import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import crypto from 'crypto';
import admin from 'firebase-admin';
import ocrRouter from './api/gemini/ocr';
import { enviarEmailBoasVindas, enviarEmailResetSenha } from './src/utils/emailService';

// Fonte única de planos vendidos. Preços SÓ no servidor: o cliente manda
// apenas { planoId, method } e nunca valor/price ID.
// Pagamento: Mercado Pago — cartão = assinatura (preapproval) com trial de
// 7 dias; Pix = Checkout Pro avulso de 30 dias (renovação = novo checkout).
const PLANOS = {
  essencial: { nome: 'Essencial', preco: 49 },
  comunidade: { nome: 'Comunidade', preco: 97 },
  federacao: { nome: 'Federação', preco: 197 },
} as const;
type PlanoId = keyof typeof PLANOS;
const TRIAL_DIAS = 7;
const MP_API = 'https://api.mercadopago.com';
// Identidade no checkout/fatura Mercado Pago (auditoria 2026-12-29):
// Checkout Pro (Pix) aceita items[].picture_url + statement_descriptor
// (até 13 caracteres). Assinatura (preapproval) NÃO aceita esses campos
// na API — lá quem identifica o produto é o `reason` ("ICM Connect X");
// nome/logo gerais da conta são configuração do painel do Mercado Pago.
// Logo oficial pública (mesma do og:image/logo do index.html).
const MP_LOGO_URL = 'https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Landing_Page__Login_transparente.png';
const MP_STATEMENT_DESCRIPTOR = 'ICM CONNECT';

function mpConfig() {
  const token = process.env.MERCADO_PAGO_ACCESS_TOKEN || process.env.MERCADOPAGO_ACCESS_TOKEN;
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET || process.env.MERCADOPAGO_WEBHOOK_SECRET;
  const base = (process.env.APP_BASE_URL || process.env.APP_URL || process.env.FRONTEND_URL || 'https://icmconnect.com.br').replace(/\/$/, '');
  return { token, secret, base };
}

async function mpFetch(mpPath: string, opts: any = {}) {
  const { token } = mpConfig();
  const r = await fetch(MP_API + mpPath, {
    ...opts,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const body: any = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error('mercadopago_error'), { status: r.status });
  return body;
}

// HMAC do webhook MP: manifest "id:<data.id>;request-id:<x-request-id>;ts:<ts>;"
// Fail-closed: sem secret ou assinatura inválida = não processa.
function mpVerifySignature(req: any): boolean {
  const { secret } = mpConfig();
  if (!secret) return false;
  const sig = String(req.headers['x-signature'] || '');
  const parts: Record<string, string> = Object.fromEntries(
    sig.split(',').map((p: string) => p.trim().split('=').map((x: string) => x.trim())),
  );
  const dataId = req.query?.['data.id'] || req.body?.data?.id;
  if (!parts.ts || !parts.v1 || !dataId) return false;
  const manifest = `id:${String(dataId).toLowerCase()};request-id:${req.headers['x-request-id'] || ''};ts:${parts.ts};`;
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(parts.v1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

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
      "form-action 'self' https://www.mercadopago.com.br https://www.mercadopago.com",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.clarity.ms",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://res.cloudinary.com https://www.gstatic.com https://www.google-analytics.com",
      "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.google-analytics.com https://www.clarity.ms",
      "frame-src 'self' https://*.firebaseapp.com",
      "worker-src 'self' blob:",
      "manifest-src 'self'",
      'upgrade-insecure-requests',
    ].join('; '));
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self "https://www.mercadopago.com.br")');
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

  // Ativa usuário + igreja só após pagamento/assinatura APROVADO no MP
  // (valor já conferido contra PLANOS no webhook). Nunca ativar no checkout.
  async function ativarAssinaturaMp(args: {
    uid: string; plano: PlanoId; mpId: string; kind: string; email?: string | null;
  }) {
    const db = admin.firestore();
    const isPix = args.kind === 'payment';
    const agora = Date.now();
    await db.collection('users').doc(args.uid).set({
      subscriptionStatus: 'active',
      paymentProvider: 'mercadopago',
      planId: args.plano,
      plano: args.plano,
      ...(isPix
        ? { mpPaymentId: args.mpId, subscriptionExpiresAt: new Date(agora + 30 * 24 * 60 * 60 * 1000) }
        : { mpSubscriptionId: args.mpId, subscriptionId: args.mpId, trialEndsAt: new Date(agora + TRIAL_DIAS * 24 * 60 * 60 * 1000) }),
      activatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastPaymentAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    await ativarIgrejaDoUsuario(args.uid, args.plano);
    if (args.email) {
      const snap = await db.collection('users').doc(args.uid).get().catch(() => null);
      const nome = snap?.data()?.nome || snap?.data()?.name || 'Membro';
      await enviarEmailBoasVindas(args.email, nome, PLANOS[args.plano].nome, false).catch(() => {});
    }
  }

  // Webhook Mercado Pago (pagamentos + assinaturas/preapproval).
  // HMAC fail-closed, dedupe persistente por tipo+id+status (pending ->
  // approved do mesmo id não é bloqueado), busca o objeto no MP e confere
  // valor x preço do plano antes de ativar. Nunca confia no corpo.
  app.post('/api/mercadopago/webhook', express.json({ limit: '1mb' }), async (req: any, res: any) => {
    if (!req.headers['x-signature']) return res.status(401).json({ error: 'assinatura_ausente' });
    const { token, secret } = mpConfig();
    if (!token || !secret) return res.status(503).json({ error: 'webhook_nao_configurado' });
    if (!mpVerifySignature(req)) return res.status(401).json({ error: 'assinatura_invalida' });

    const type = req.body?.type || req.query?.type;
    const id = req.body?.data?.id || req.query?.['data.id'];
    if (!id || !['payment', 'subscription_preapproval', 'subscription_authorized_payment'].includes(type)) {
      return res.status(200).json({ ok: true, ignored: true });
    }

    const db = admin.firestore();
    let eventRef: any = null;
    try {
      // subscription_authorized_payment: id é do pagamento autorizado da
      // assinatura; valor/status vêm dele e a referência, do preapproval.
      let obj: any;
      if (type === 'subscription_preapproval') {
        obj = await mpFetch(`/preapproval/${id}`);
      } else if (type === 'subscription_authorized_payment') {
        const authorized = await mpFetch(`/authorized_payments/${id}`);
        const preapproval = authorized.preapproval_id
          ? await mpFetch(`/preapproval/${authorized.preapproval_id}`)
          : {};
        obj = { ...authorized, external_reference: preapproval.external_reference, payer: { email: preapproval.payer_email } };
      } else {
        obj = await mpFetch(`/v1/payments/${id}`);
      }
      const status = String(obj.status || 'unknown');
      eventRef = db.collection('mercadopago_events').doc(`${type}_${id}_${status}`.replace(/[^A-Za-z0-9_-]/g, '_'));
      try {
        await eventRef.create({ type, mpId: String(id), status, receivedAt: admin.firestore.FieldValue.serverTimestamp() });
      } catch (e: any) {
        if (e?.code === 6 || /already exists/i.test(e?.message || '')) {
          return res.status(200).json({ ok: true, duplicate: true });
        }
        throw e;
      }

      const [prefix, uid, planoRaw] = String(obj.external_reference || '').split(':');
      const plano = (planoRaw in PLANOS ? planoRaw : null) as PlanoId | null;
      const amount = type === 'subscription_preapproval'
        ? obj.auto_recurring?.transaction_amount
        : obj.transaction_amount;
      const approved = type === 'subscription_preapproval'
        ? status === 'authorized'
        : type === 'subscription_authorized_payment'
          ? status === 'processed'
          : status === 'approved';
      const valorOk = plano != null && Math.abs(Number(amount) - PLANOS[plano].preco) < 0.01;

      if (prefix !== 'icm' || !uid || !plano || !valorOk) {
        console.warn('Webhook MP ignorado (referência/valor):', { type, id: String(id), status });
        await eventRef.update({ result: 'ignored' }).catch(() => {});
        return res.status(200).json({ ok: true, ignored: true });
      }
      if (approved) {
        await ativarAssinaturaMp({
          uid, plano, mpId: String(id),
          kind: type === 'payment' ? 'payment' : 'subscription',
          email: obj.payer?.email || null,
        });
        await eventRef.update({ result: 'activated', plano }).catch(() => {});
      } else {
        await eventRef.update({ result: `status_${status}` }).catch(() => {});
      }
      return res.status(200).json({ ok: true });
    } catch (e: any) {
      if (eventRef) await eventRef.delete().catch(() => {}); // libera retry do MP
      console.error('Erro no webhook MP:', e?.message);
      return res.status(502).json({ error: 'webhook_processamento' });
    }
  });

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  app.get('/api/heartbeat', (req, res) => {
    res.json({ status: 'active', timestamp: new Date().toISOString() });
  });

  // Checkout Mercado Pago — exige login. Cliente manda só { planoId, method }.
  // method 'pix' = Checkout Pro 30 dias; 'card' (padrão) = assinatura
  // preapproval com trial de 7 dias. Preço vem só de PLANOS (servidor).
  async function handleMpCheckout(req: any, res: any) {
    const { token, base } = mpConfig();
    if (!token) return res.status(503).json({ error: 'pagamento_indisponivel' });
    const planoRaw = req.body?.planoId || req.body?.plan;
    const plano = (planoRaw in PLANOS ? planoRaw : null) as PlanoId | null;
    if (!plano) return res.status(400).json({ error: 'plano_invalido' });
    const method = req.body?.method || req.body?.metodo;
    const email = req.user?.email;
    const uid = req.user?.uid;
    if (!uid || !email) return res.status(400).json({ error: 'email_ausente' });
    const externalReference = `icm:${uid}:${plano}`;
    const notificationUrl = `${base}/api/mercadopago/webhook`;
    try {
      const out = method === 'pix'
        ? await mpFetch('/checkout/preferences', {
            method: 'POST',
            headers: { 'X-Idempotency-Key': crypto.randomUUID() },
            body: JSON.stringify({
              items: [{
                id: `icm:${plano}`,
                title: `ICM Connect ${PLANOS[plano].nome} — 30 dias`,
                description: `Assinatura ICM Connect plano ${PLANOS[plano].nome} por 30 dias (gestão ministerial para igrejas).`,
                picture_url: MP_LOGO_URL,
                quantity: 1,
                currency_id: 'BRL',
                unit_price: PLANOS[plano].preco,
              }],
              statement_descriptor: MP_STATEMENT_DESCRIPTOR,
              payer: { email },
              external_reference: externalReference,
              notification_url: notificationUrl,
              back_urls: {
                success: `${base}/planos?pagamento=retorno`,
                pending: `${base}/planos?pagamento=retorno`,
                failure: `${base}/planos?pagamento=retorno`,
              },
              auto_return: 'approved',
              payment_methods: {
                excluded_payment_types: [
                  { id: 'credit_card' }, { id: 'debit_card' }, { id: 'ticket' },
                  { id: 'atm' }, { id: 'prepaid_card' },
                ],
              },
            }),
          })
        : await mpFetch('/preapproval', {
            method: 'POST',
            headers: { 'X-Idempotency-Key': crypto.randomUUID() },
            body: JSON.stringify({
              reason: `ICM Connect ${PLANOS[plano].nome}`,
              external_reference: externalReference,
              payer_email: email,
              back_url: `${base}/planos?pagamento=retorno`,
              notification_url: notificationUrl,
              auto_recurring: {
                frequency: 1,
                frequency_type: 'months',
                transaction_amount: PLANOS[plano].preco,
                currency_id: 'BRL',
                free_trial: { frequency: TRIAL_DIAS, frequency_type: 'days' },
              },
              status: 'pending',
            }),
          });
      if (!out.init_point) return res.status(502).json({ error: 'checkout_falhou' });
      return res.json({ url: out.init_point, init_point: out.init_point });
    } catch (e: any) {
      console.error('Erro no checkout MP:', e?.message);
      return res.status(502).json({ error: 'checkout_falhou' });
    }
  }
  app.post('/api/mercadopago/checkout', rateLimit(10, 10 * 60 * 1000), requireAuth, handleMpCheckout);
  // Alias legado do front antigo — agora também exige login e vai p/ o MP.
  app.post('/api/checkout', rateLimit(10, 10 * 60 * 1000), requireAuth, handleMpCheckout);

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
- Essencial: R$ ${PLANOS.essencial.preco}/mês (1 igreja, até 50 membros)
- Comunidade: R$ ${PLANOS.comunidade.preco}/mês (membros ilimitados, OCR de comprovantes)
- Federação: R$ ${PLANOS.federacao.preco}/mês (múltiplas igrejas/filiais)
- Teste de 7 dias grátis sem cartão pelo cadastro; assinatura paga via Mercado Pago (cartão com trial de 7 dias ou Pix de 30 dias).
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
