import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import admin from 'firebase-admin';
import ocrRouter from './api/gemini/ocr';
import Stripe from 'stripe';
import { enviarEmailBoasVindas, enviarEmailResetSenha } from './src/utils/emailService';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2025-01-27.acacia' as any,
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.NODE_ENV === 'production' ? (Number(process.env.PORT) || 3000) : 3000;

  if (!admin.apps.length) {
    try {
      const serviceAccountEnv = process.env.FIREBASE_SERVICE_ACCOUNT;
      if (serviceAccountEnv) {
        const serviceAccount = JSON.parse(serviceAccountEnv);
        console.log('🔍 Iniciando Firebase Admin. Projeto:', serviceAccount.project_id);
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: serviceAccount.project_id,
        });
        console.log('✅ Firebase Admin inicializado. Projeto:', serviceAccount.project_id);
        
        const testDb = admin.firestore();
        console.log('✅ Firestore client criado. Database:', (testDb as any).databaseId || '(default)');
      } else {
        console.error('❌ FIREBASE_SERVICE_ACCOUNT não configurado');
      }
    } catch (e: any) {
      console.error('❌ Firebase Admin init error:', e.message);
    }
  }

  // CORS Middleware
  app.use(cors({
    origin: [
      'https://icmconnect.com.br',
      'https://www.icmconnect.com.br',
      process.env.FRONTEND_URL || 'https://icmconnect.com.br',
      'http://localhost:5173',
      'http://localhost:3000'
    ],
    credentials: true
  }));

  async function requireAuth(req: any, res: any, next: any) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: 'Token ausente.' });
    try {
      const token = authHeader.split('Bearer ')[1];
      req.user = await admin.auth().verifyIdToken(token);
      next();
    } catch (error) {
      return res.status(401).json({ error: 'Sessão inválida.' });
    }
  }

  function requireAdmin(req: any, res: any, next: any) {
    if (req.user && (req.user.admin === true || req.user.role === 'admin' || req.user.email === 'gustavomacedo.consultor@gmail.com')) return next();
    return res.status(403).json({ error: 'Acesso negado.' });
  }

  // JSON and URL-encoded body parsers with limits
  app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig || !webhookSecret) {
      console.error('Webhook: assinatura ou secret ausente');
      return res.status(400).send('Webhook configuration error');
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    console.log('✅ Evento Stripe recebido:', event.type);

    try {
      const db = admin.firestore();

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as any;
          const planId = session.metadata?.planId;
          
          // Filtro: só processar eventos do ICM Connect (que têm planId)
          if (!planId) {
            console.log('⏭️ Evento ignorado (não é do ICM Connect):', session.id);
            return res.json({ received: true, skipped: true });
          }
          
          const rawEmail = session.customer_details?.email || session.customer_email;
          const customerEmail = rawEmail?.toLowerCase() || null;
          const subscriptionId = session.subscription || null;
          const customerId = session.customer || null;
          const firebaseUid = session.metadata?.firebaseUid || null;

          console.log('Checkout concluído (ICM Connect):', { customerEmail, subscriptionId, customerId, planId, firebaseUid });

          if (!customerEmail) {
            console.warn('Sem email no checkout, ignorando');
            return res.json({ received: true, skipped: true });
          }

          let nomeUsuario = session.customer_details?.name || 'Membro';
          let needsPasswordSetup = false;

          if (firebaseUid) {
            const userRef = db.collection('users').doc(firebaseUid);
            const userSnap = await userRef.get();
            if (userSnap.exists) {
              const userData = userSnap.data();
              nomeUsuario = userData?.nome || userData?.name || nomeUsuario;
            }
            await userRef.update({
              subscriptionStatus: 'active',
              subscriptionId: subscriptionId || null,
              stripeCustomerId: customerId || null,
              planId: planId || 'unknown',
              trialEndsAt: null,
              activatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
            console.log('Usuário autenticado ativado por UID:', firebaseUid);
            if (customerEmail) {
              const planoNome = planId === 'price_1UNxo3BejuJh61udAwPl81gB' ? 'Essencial'
                : planId === 'price_1UNxqPBejuJh61udL41oFvVb' ? 'Avançado'
                : planId === 'price_1UNxr9BejuJh61ud81kGf812' ? 'Igreja Completa' : 'Plano ICM Connect';
              await enviarEmailBoasVindas(customerEmail, nomeUsuario, planoNome, false);
            }
          } else if (customerEmail) {
            const snapshot = await db.collection('users').where('email', '==', customerEmail.toLowerCase()).limit(1).get();
            if (!snapshot.empty) {
              const userDoc = snapshot.docs[0];
              const userData = userDoc.data();
              nomeUsuario = userData.nome || userData.name || nomeUsuario;
              await userDoc.ref.update({
                subscriptionStatus: 'active',
                subscriptionId: subscriptionId || null,
                stripeCustomerId: customerId || null,
                planId: planId || 'unknown',
                trialEndsAt: null,
                activatedAt: admin.firestore.FieldValue.serverTimestamp(),
              });
              console.log('Usuário existente ativado por email:', customerEmail);
            } else {
              needsPasswordSetup = true;
              const newUserRef = db.collection('users').doc();
              await newUserRef.set({
                uid: newUserRef.id,
                email: customerEmail.toLowerCase(),
                nome: nomeUsuario || 'Membro',
                role: 'ADMIN_IGREJA',
                id_igreja: null,
                subscriptionStatus: 'active',
                planId: planId || 'unknown',
                stripeCustomerId: customerId || null,
                subscriptionId: subscriptionId || null,
                needsPasswordSetup: true,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
              });
              console.log('Novo usuário pendente criado via Landing Page:', customerEmail);
            }

            const planoNome = planId === 'price_1UNxo3BejuJh61udAwPl81gB' ? 'Essencial'
              : planId === 'price_1UNxqPBejuJh61udL41oFvVb' ? 'Avançado'
              : planId === 'price_1UNxr9BejuJh61ud81kGf812' ? 'Igreja Completa' : 'Plano ICM Connect';

            await enviarEmailBoasVindas(customerEmail, nomeUsuario, planoNome, needsPasswordSetup);
          }
          break;
        }

        case 'invoice.paid': {
          const invoice = event.data.object as any;
          const customerEmail = invoice.customer_email || null;
          console.log('Fatura paga:', invoice.id, customerEmail);
          if (customerEmail) {
            const snapshot = await db.collection('users').where('email', '==', customerEmail).limit(1).get();
            if (!snapshot.empty) {
              await snapshot.docs[0].ref.update({
                subscriptionStatus: 'active',
                lastPaymentAt: admin.firestore.FieldValue.serverTimestamp(),
              });
            }
          }
          break;
        }

        case 'customer.subscription.updated': {
          const sub = event.data.object as any;
          console.log('Assinatura atualizada:', sub.id, sub.status);
          break;
        }

        case 'customer.subscription.deleted': {
          const sub = event.data.object as any;
          console.log('Assinatura cancelada:', sub.id);
          if (sub.id) {
            const snapshot = await db.collection('users').where('subscriptionId', '==', sub.id).limit(1).get();
            if (!snapshot.empty) {
              await snapshot.docs[0].ref.update({
                subscriptionStatus: 'canceled',
                canceledAt: admin.firestore.FieldValue.serverTimestamp(),
              });
            }
          }
          break;
        }

        case 'invoice.payment_failed': {
          const invoice = event.data.object as any;
          console.log('Pagamento falhou:', invoice.id, invoice.customer_email);
          break;
        }

        default:
          console.log('Evento não tratado:', event.type);
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error('❌ Erro no webhook:', {
        message: error.message,
        code: error.code,
        details: error.details,
        eventType: event.type,
        stack: error.stack?.substring(0, 500)
      });
      res.status(500).json({ error: 'Webhook handler failed', detail: error.message });
    }
  });

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // API routes FIRST
  app.get('/api/heartbeat', (req, res) => {
    res.json({ status: 'active', timestamp: new Date().toISOString() });
  });

  app.post('/api/checkout', async (req, res) => {
    const { priceId, skipAuth } = req.body;
    console.log('API /api/checkout called with priceId:', priceId, 'skipAuth:', skipAuth);

    try {
      let firebaseUid = null;
      let customerEmail = null;
      const authHeader = req.headers.authorization;
      if (!skipAuth && authHeader && authHeader.startsWith('Bearer ')) {
        try {
          const token = authHeader.split('Bearer ')[1];
          const decoded = await admin.auth().verifyIdToken(token);
          firebaseUid = decoded.uid;
          customerEmail = decoded.email;
        } catch (e) {
          console.warn('Could not verify token in checkout:', e);
        }
      }

      const baseUrl = req.headers.origin || process.env.APP_URL || 'https://icmconnect.com.br';
      
      const sessionConfig: any = {
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${baseUrl}/definir-senha?email=${encodeURIComponent(customerEmail || '')}&novo=true`,
        cancel_url: `${baseUrl}/planos?canceled=true`,
        metadata: {
          planId: priceId,
          firebaseUid: firebaseUid || '',
          origem: firebaseUid ? 'platform' : 'landing',
        },
        subscription_data: {
          metadata: {
            planId: priceId,
            firebaseUid: firebaseUid || '',
          },
        },
      };

      if (customerEmail) {
        sessionConfig.customer_email = customerEmail;
      }

      const session = await stripe.checkout.sessions.create(sessionConfig);

      let needsPasswordSetup = false;
      if (!firebaseUid && customerEmail) {
        const snapshot = await admin.firestore().collection('users').where('email', '==', customerEmail).limit(1).get();
        if (snapshot.empty) {
          needsPasswordSetup = true;
        }
      }

      console.log('Session created:', session.id, 'needsPasswordSetup:', needsPasswordSetup);
      res.json({ url: session.url, needsPasswordSetup });
    } catch (error) {
      console.error('Stripe error:', error);
      res.status(500).json({ error: 'Failed to create checkout session' });
    }
  });

  const handleResetPasswordEndpoint = async (req: express.Request, res: express.Response) => {
    const { email } = req.body;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'E-mail é obrigatório.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    console.log('📬 Solicitação de reset de senha para:', cleanEmail);

    try {
      if (!admin.apps.length) {
        throw new Error('Firebase Admin não está inicializado.');
      }

      let nome = 'Pastor(a)';
      let authUserExists = true;

      // 1. Tenta obter o usuário do Firebase Auth
      try {
        const userRecord = await admin.auth().getUserByEmail(cleanEmail);
        if (userRecord.displayName) {
          nome = userRecord.displayName;
        }
      } catch (authErr: any) {
        if (authErr.code === 'auth/user-not-found') {
          authUserExists = false;
        } else {
          throw authErr;
        }
      }

      // 2. Busca dados complementares no Firestore se existirem
      const db = admin.firestore();
      let firestoreUserDoc: FirebaseFirestore.DocumentSnapshot | null = null;
      try {
        const userSnap = await db.collection('users').where('email', '==', cleanEmail).limit(1).get();
        if (!userSnap.empty) {
          firestoreUserDoc = userSnap.docs[0];
          const data = firestoreUserDoc.data();
          nome = data?.nome || data?.name || nome;
        }
      } catch (dbErr) {
        console.warn('Aviso ao consultar Firestore para reset de senha:', dbErr);
      }

      // 3. Se não existe no Auth mas existe no Firestore (compra recente pelo Checkout sem senha criada ainda)
      if (!authUserExists) {
        if (firestoreUserDoc) {
          try {
            const newAuthUser = await admin.auth().createUser({
              email: cleanEmail,
              displayName: nome,
            });
            authUserExists = true;
            await firestoreUserDoc.ref.update({
              uid: newAuthUser.uid,
              needsPasswordSetup: false,
            });
          } catch (createErr) {
            console.error('Erro ao provisionar Auth user para checkout pendente:', createErr);
          }
        } else {
          return res.status(404).json({
            code: 'auth/user-not-found',
            error: 'Este endereço de e-mail não foi encontrado em nossa base de pastores.'
          });
        }
      }

      // 4. Gera link de redefinição de senha com Firebase Admin
      const firebaseLink = await admin.auth().generatePasswordResetLink(cleanEmail);
      const url = new URL(firebaseLink);
      const oobCode = url.searchParams.get('oobCode');
      const linkReset = `https://icmconnect.com.br/definir-senha?oobCode=${oobCode}&email=${encodeURIComponent(cleanEmail)}`;

      // 5. Envia o e-mail personalizado com Resend
      await enviarEmailResetSenha(cleanEmail, nome, linkReset);

      // 6. Atualiza flag needsPasswordSetup no Firestore se ainda estiver ativa
      if (firestoreUserDoc) {
        try {
          await firestoreUserDoc.ref.update({ needsPasswordSetup: false });
        } catch (e) {}
      }

      return res.json({
        success: true,
        message: 'E-mail de recuperação enviado com sucesso via Resend.'
      });
    } catch (err: any) {
      console.error('❌ Erro ao processar reset de senha:', err);
      if (err.code === 'auth/user-not-found') {
        return res.status(404).json({
          code: 'auth/user-not-found',
          error: 'Este endereço de e-mail não foi encontrado em nossa base de pastores.'
        });
      }
      return res.status(500).json({
        error: 'Erro ao enviar e-mail de recuperação. Tente novamente mais tarde.',
        details: err.message
      });
    }
  };

  app.post('/api/auth/reset-password', handleResetPasswordEndpoint);
  app.post('/api/reset-password', handleResetPasswordEndpoint);

  // Rotas protegidas solicitadas
  app.post('/api/corrigir-redacao', requireAuth, async (_req, res) => {
    res.json({ success: true, message: 'Endpoint protegido de redação ativo.' });
  });

  app.post('/api/admin/grant-access', requireAuth, requireAdmin, async (_req, res) => {
    res.json({ success: true, message: 'Acesso concedido com sucesso.' });
  });

  // Mount the modular OCR Router protegido com requireAuth
  app.use('/api/gemini/ocr', requireAuth, ocrRouter);

  // SEO: robots.txt and sitemap.xml
  app.get('/robots.txt', (req, res) => {
    res.type('text/plain');
    res.send(`User-agent: *
Allow: /

Sitemap: https://portaldafe.com/sitemap.xml`);
  });

  app.get('/sitemap.xml', (req, res) => {
    res.type('application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://portaldafe.com/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://portaldafe.com/login</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`);
  });

  // Vite middleware for development
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = __dirname.endsWith("dist") ? __dirname : path.join(__dirname, "dist");
  
  if (!isProd) {
    try {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      console.log('Vite middleware loaded');
    } catch (e) {
      console.warn('Failed to load Vite middleware, falling back to static serving');
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } else {
    // Static files and SPA fallback
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
