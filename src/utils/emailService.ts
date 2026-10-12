import { Resend } from 'resend';

let resendClient: Resend | null = null;

function getResend(): Resend {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new Error('RESEND_API_KEY não configurada');
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

export async function enviarEmailBoasVindas(email: string, nome: string, plano: string, needsPasswordSetup?: boolean) {
  try {
    const appUrl = process.env.APP_URL || 'https://icmconnect.com.br';
    const actionUrl = needsPasswordSetup 
      ? `${appUrl}/recuperar-senha?email=${encodeURIComponent(email)}&novo=true`
      : `${appUrl}/dashboard`;
    const buttonText = needsPasswordSetup ? 'Definir Minha Senha' : 'Acessar o Sistema';

    await getResend().emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'nao-responda@icmconnect.com.br',
      to: email,
      replyTo: process.env.RESEND_REPLY_TO || 'contato@icmconnect.com.br',
      subject: '🎉 Bem-vindo ao ICM Connect!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9;">
          <div style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <div style="text-align: center; margin-bottom: 30px;">
              <img src="https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Landing_Page__Login_transparente.png" alt="ICM Connect" style="width: 200px;" />
            </div>
            <h1 style="color: #1E3A8A; font-size: 24px;">Olá, ${nome}!</h1>
            <p style="color: #333; line-height: 1.6;">É com grande alegria que damos as boas-vindas à sua igreja ao <strong>ICM Connect</strong>.</p>
            <p style="color: #333; line-height: 1.6;">Seu plano <strong style="color: #C59B4B;">${plano}</strong> está ativo. A partir de agora você tem acesso completo a:</p>
            <ul style="color: #333; line-height: 1.8;">
              <li>Gestão de membros</li>
              <li>Controle financeiro (dízimos e ofertas)</li>
              <li>Relatórios em PDF personalizados</li>
              <li>Eventos e obrigações</li>
              <li>Aplicativo PWA (instale no celular)</li>
            </ul>
            <div style="text-align: center; margin: 32px 0;">
              <a href="${actionUrl}" style="background: #C59B4B; color: white; padding: 14px 32px; text-decoration: none; border-radius: 10px; display: inline-block; font-weight: bold;">${buttonText}</a>
            </div>
            <p style="color: #666; font-size: 13px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
              Qualquer dúvida, responda este e-mail ou chame no WhatsApp: (14) 98157-0008
            </p>
          </div>
          <p style="color: #999; font-size: 11px; text-align: center; margin-top: 20px;">
            © 2026 ICM Connect - Gestão Ministerial para Igrejas<br>
            <a href="https://icmconnect.com.br" style="color: #999;">icmconnect.com.br</a>
          </p>
        </div>
      `,
    });
    console.log('✅ E-mail de boas-vindas enviado para:', email);
  } catch (error) {
    console.error('❌ Erro ao enviar e-mail:', error);
  }
}

export async function enviarEmailResetSenha(email: string, nome: string, linkReset: string) {
  try {
    await getResend().emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'nao-responda@icmconnect.com.br',
      to: email,
      replyTo: process.env.RESEND_REPLY_TO || 'contato@icmconnect.com.br',
      subject: '🔐 Redefinição de Senha - ICM Connect',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9;">
          <div style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <div style="text-align: center; margin-bottom: 30px;">
              <img src="https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Landing_Page__Login_transparente.png" alt="ICM Connect" style="width: 200px;" />
            </div>
            <h1 style="color: #1E3A8A; font-size: 24px;">Olá, ${nome}!</h1>
            <p style="color: #333; line-height: 1.6;">Recebemos uma solicitação para definir ou redefinir a senha da sua conta no <strong>ICM Connect</strong>.</p>
            <p style="color: #333; line-height: 1.6;">Clique no botão abaixo para criar sua senha de acesso com segurança:</p>
            <div style="text-align: center; margin: 32px 0;">
              <a href="${linkReset}" style="background: #C59B4B; color: white; padding: 14px 32px; text-decoration: none; border-radius: 10px; display: inline-block; font-weight: bold;">Redefinir Minha Senha</a>
            </div>
            <p style="color: #666; font-size: 13px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
              Se você não solicitou este e-mail, ignore esta mensagem. Seu acesso continua protegido.
            </p>
            <p style="color: #666; font-size: 13px; margin-top: 10px;">
              Qualquer dúvida, responda este e-mail ou chame no WhatsApp: (14) 98157-0008
            </p>
          </div>
          <p style="color: #999; font-size: 11px; text-align: center; margin-top: 20px;">
            © 2026 ICM Connect - Gestão Ministerial para Igrejas<br>
            <a href="https://icmconnect.com.br" style="color: #999;">icmconnect.com.br</a>
          </p>
        </div>
      `,
    });
    console.log('✅ E-mail de reset de senha enviado para:', email);
    return { success: true };
  } catch (error) {
    console.error('❌ Erro ao enviar e-mail de reset:', error);
    throw error;
  }
}

export async function enviarEmailVerificacao(email: string, nome: string, linkVerificacao: string) {
  try {
    await getResend().emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'nao-responda@icmconnect.com.br',
      to: email,
      replyTo: process.env.RESEND_REPLY_TO || 'contato@icmconnect.com.br',
      subject: '✉️ Confirme seu e-mail - ICM Connect',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9;">
          <div style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
            <div style="text-align: center; margin-bottom: 30px;">
              <img src="https://res.cloudinary.com/omdvcma9/image/upload/v1791392161/Landing_Page__Login_transparente.png" alt="ICM Connect" style="width: 200px;" />
            </div>
            <h1 style="color: #1E3A8A; font-size: 24px;">Olá, ${nome}!</h1>
            <p style="color: #333; line-height: 1.6;">Obrigado por se cadastrar no <strong>ICM Connect</strong>.</p>
            <p style="color: #333; line-height: 1.6;">Clique no botão abaixo para confirmar seu endereço de e-mail:</p>
            <div style="text-align: center; margin: 32px 0;">
              <a href="${linkVerificacao}" style="background: #C59B4B; color: white; padding: 14px 32px; text-decoration: none; border-radius: 10px; display: inline-block; font-weight: bold;">Confirmar E-mail</a>
            </div>
            <p style="color: #666; font-size: 13px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
              Qualquer dúvida, responda este e-mail ou chame no WhatsApp: (14) 98157-0008
            </p>
          </div>
          <p style="color: #999; font-size: 11px; text-align: center; margin-top: 20px;">
            © 2026 ICM Connect - Gestão Ministerial para Igrejas<br>
            <a href="https://icmconnect.com.br" style="color: #999;">icmconnect.com.br</a>
          </p>
        </div>
      `,
    });
    console.log('✅ E-mail de verificação enviado para:', email);
    return { success: true };
  } catch (error) {
    console.error('❌ Erro ao enviar e-mail de verificação:', error);
    throw error;
  }
}

