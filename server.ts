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

// Fonte única de planos vendidos (nome e preço exibidos nos cards/landing).
// Os price IDs padrão abaixo são os de TESTE já usados; ao virar para live,
// defina STRIPE_PRICE_* com os price IDs live (objetos test/live são separados
// no Stripe) junto com STRIPE_SECRET_KEY e STRIPE_WEBHOOK_SECRET live.
const PLANOS = {
  essencial: { nome: 'Essencial', precoExibido: 49, priceId: process.env.STRIPE_PRICE_ESSENCIAL || 'price_1UNxo3BejuJh61udAwPl81gB' },
  comunidade: { nome: 'Comunidade', precoExibido: 97, priceId: process.env.STRIPE_PRICE_COMUNIDADE || 'price_1UNxp1BejuJh61udyjj3Wriy' },
  federacao: { nome: 'Federação', precoExibido: 197, priceId: process.env.STRIPE_PRICE_FEDERACAO || 'price_1UNxpSBejuJh61udOPsj0OrV' },
} as const;
type PlanoId = keyof typeof PLANOS;
// Nomes por price ID, incluindo planos legados fora de venda (só p/ webhook/e-mail).
const NOME_POR_PRICE_ID: Record<string, string> = {
  ...Object.fromEntries(Object.values(PLANOS).map((p) => [p.priceId, p.nome])),
  price_1UNxqPBejuJh61udL41oFvVb: 'Avançado (legado)',
  price_1UNxr9BejuJh61ud81kGf812: 'Igreja Completa (legado)',
};
const planoNomePorPriceId = (priceId?: string | null) =>
  (priceId && NOME_POR_PRICE_ID[priceId]) || 'Plano ICM Connect';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (auditoria SaaS 2026-12)
  app.use((_req, res, next) => {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('Content-Security-Policy', [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self' https://checkout.stripe.com",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.clarity.ms https://js.stripe.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://res.cloudinary.com https://www.gstatic.com https://www.google-analytics.com",
      "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://api.stripe.com https://www.google-analytics.com https://www.clarity.ms",
      "frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://*.firebaseapp.com",
      "worker-src 'self' blob:",
      "manifest-src 'self'",
      'upgrade-insecure-requests',
    ].join('; '));
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.stripe.com")');
    next();
  });

  // Rate-limit simples em memória (por IP) para rotas sensíveis
  const rateBuckets = new Map<string, { count: number; resetAt: number }>();
  function rateLimit(max: number, windowMs: number) {
    return (req: any, res: any, next: any) => {
      const key = `${req.path}:${req.ip || req.socket?.remoteAddress || 'unknown'}`;
      const now = Date.now();
      const bucket = rateBuckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
        return next();
      }
      bucket.count += 1;
      if (bucket.count > max) {
        return res.status(429).json({ error: 'Muitas tentativas. Tente novamente mais tarde.' });
      }
      return next();
    };
  }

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
  const corsOrigins = [
    'https://icmconnect.com.br',
    'https://www.icmconnect.com.br',
    process.env.FRONTEND_URL || 'https://icmconnect.com.br',
    ...(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:5173', 'http://localhost:3000']),
  ];
  app.use(cors({ origin: corsOrigins, credentials: true }));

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
  // Pagamento confirmado tira a igreja do trial/expirado (senão o pagante
  // continuaria bloqueado pela expiração do teste de 7 dias).
  async function ativarIgrejaDoUsuario(uid: string, planoId?: string | null) {
    try {
      const db = admin.firestore();
      const userSnap = await db.collection('users').doc(uid).get();
      const idIgreja = userSnap.data()?.id_igreja;
      if (idIgreja && idIgreja !== 'master') {
        await db.collection('igrejas').doc(idIgreja).update({
          status: 'ativo',
          ...(planoId && planoId in PLANOS ? { plano: planoId } : {}),
          ativadoEm: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    } catch (e: any) {
      console.error('Erro ao ativar igreja após pagamento:', e?.message);
    }
  }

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

    const db = admin.firestore();
    const eventRef = db.collection('stripe_events').doc(event.id);
    try {
      await eventRef.create({
        type: event.type,
        status: 'processing',
        receivedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } catch (e: any) {
      if (e?.code === 6 || /already exists/i.test(e?.message || '')) {
        return res.json({ received: true, duplicate: true });
      }
      console.error('Erro ao registrar evento Stripe:', e?.message);
      return res.status(500).json({ error: 'Webhook handler failed' });
    }

    try {

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as any;
          const planId = session.metadata?.planId;
          
          // Filtro: só processar eventos do ICM Connect (que têm planId)
          if (!planId) {
            console.log('⏭️ Evento ignorado (não é do ICM Connect):', session.id);
            await eventRef.update({ status: 'skipped' }).catch(() => {}); return res.json({ received: true, skipped: true });
          }
          
          const rawEmail = session.customer_details?.email || session.customer_email;
          const customerEmail = rawEmail?.toLowerCase() || null;
          const subscriptionId = session.subscription || null;
          const customerId = session.customer || null;
          const firebaseUid = session.metadata?.firebaseUid || null;

          console.log('Checkout concluído (ICM Connect):', { customerEmail, subscriptionId, customerId, planId, firebaseUid });

          if (!customerEmail) {
            console.warn('Sem email no checkout, ignorando');
            await eventRef.update({ status: 'skipped' }).catch(() => {}); return res.json({ received: true, skipped: true });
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
              await ativarIgrejaDoUsuario(firebaseUid, session.metadata?.planoId);
              await enviarEmailBoasVindas(customerEmail, nomeUsuario, planoNomePorPriceId(planId), false);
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

            if (!snapshot.empty) {
              await ativarIgrejaDoUsuario(snapshot.docs[0].id, session.metadata?.planoId);
            }
            await enviarEmailBoasVindas(customerEmail, nomeUsuario, planoNomePorPriceId(planId), needsPasswordSetup);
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

      await eventRef.update({ status: 'processed', processedAt: admin.firestore.FieldValue.serverTimestamp() }).catch(() => {});
      res.json({ received: true });
    } catch (error: any) {
      await eventRef.delete().catch(() => {});
      console.error('❌ Erro no webhook:', {
        message: error.message,
        code: error.code,
        details: error.details,
        eventType: event.type,
        stack: error.stack?.substring(0, 500)
      });
      res.status(500).json({ error: 'Webhook handler failed' });
    }
  });

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // API routes FIRST
  app.get('/api/heartbeat', (req, res) => {
    res.json({ status: 'active', timestamp: new Date().toISOString() });
  });

  app.post('/api/checkout', rateLimit(10, 10 * 60 * 1000), async (req, res) => {
    const { planoId, priceId: priceIdBody } = req.body || {};
    const plano: PlanoId | undefined = planoId in PLANOS
      ? planoId
      : (Object.keys(PLANOS) as PlanoId[]).find((id) => PLANOS[id].priceId === priceIdBody);
    if (!plano) {
      return res.status(400).json({ error: 'Plano inválido.' });
    }
    const priceId = PLANOS[plano].priceId;

    try {
      let firebaseUid = null;
      let customerEmail = null;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
          const token = authHeader.split('Bearer ')[1];
          const decoded = await admin.auth().verifyIdToken(token);
          firebaseUid = decoded.uid;
          customerEmail = decoded.email;
        } catch (e) {
          console.warn('Could not verify token in checkout:', e);
        }
      }

      const baseUrl = (process.env.APP_URL || 'https://icmconnect.com.br').replace(/\/$/, '');
      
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
          planoId: plano,
          firebaseUid: firebaseUid || '',
          origem: firebaseUid ? 'platform' : 'landing',
        },
        subscription_data: {
          metadata: {
            planId: priceId,
            planoId: plano,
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
          // Resposta genérica: não enumerar usuários
          return res.json({
            success: true,
            message: 'Se o e-mail estiver cadastrado, você receberá as instruções de recuperação.'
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
        return res.json({
          success: true,
          message: 'Se o e-mail estiver cadastrado, você receberá as instruções de recuperação.'
        });
      }
      return res.status(500).json({
        error: 'Erro ao enviar e-mail de recuperação. Tente novamente mais tarde.'
      });
    }
  };

  app.post('/api/auth/reset-password', rateLimit(5, 15 * 60 * 1000), handleResetPasswordEndpoint);
  app.post('/api/reset-password', rateLimit(5, 15 * 60 * 1000), handleResetPasswordEndpoint);

  // Rotas protegidas solicitadas
  app.post('/api/corrigir-redacao', requireAuth, async (_req, res) => {
    res.json({ success: true, message: 'Endpoint protegido de redação ativo.' });
  });

  app.post('/api/admin/grant-access', requireAuth, requireAdmin, async (_req, res) => {
    res.json({ success: true, message: 'Acesso concedido com sucesso.' });
  });

  // Mount the modular OCR Router protegido com requireAuth
  app.use('/api/gemini/ocr', requireAuth, ocrRouter);

  // SEO/GEO: robots.txt, sitemap.xml e llms.txt (domínio oficial icmconnect.com.br)
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain');
    res.send(`User-agent: *
Allow: /
Disallow: /login
Disallow: /admin
Disallow: /app
Disallow: /api/

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

Sitemap: https://icmconnect.com.br/sitemap.xml`);
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.type('application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://icmconnect.com.br/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://icmconnect.com.br/planos</loc>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>`);
  });

  app.get('/llms.txt', (_req, res) => {
    res.type('text/plain');
    res.send(`# ICM Connect
> Plataforma de gestão ministerial para igrejas, da Connect ID (Garça/SP, Brasil). Membros, financeiro e dízimos, escalas e comunicação em um só lugar.
## Planos
- Essencial: R$ ${PLANOS.essencial.precoExibido}/mês (1 igreja, até 50 membros)
- Comunidade: R$ ${PLANOS.comunidade.precoExibido}/mês (membros ilimitados, OCR de comprovantes)
- Federação: R$ ${PLANOS.federacao.precoExibido}/mês (múltiplas igrejas/filiais)
- Teste de 7 dias grátis sem cartão pelo cadastro; assinatura paga via Stripe.
## Páginas
- https://icmconnect.com.br/ : o que é e para quem
- https://icmconnect.com.br/planos : planos e como começar
## Empresa
- Connect ID — https://connectid.com.br
`);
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
