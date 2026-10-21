import nodemailer from 'nodemailer';

let transporter = null;

export function hasMailConfig() {
  return Boolean(process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
}

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
  }
  return transporter;
}

// Envia o e-mail com o código de verificação de cadastro. Lança erro se o
// servidor não tiver as credenciais de SMTP configuradas.
export async function sendVerificationEmail(to, code) {
  if (!hasMailConfig()) {
    const error = new Error('O servidor ainda não tem envio de e-mail configurado (SMTP_HOST/SMTP_USER/SMTP_PASS em server/.env).');
    error.status = 500;
    throw error;
  }
  const configuredFrom = process.env.MAIL_FROM?.trim() || process.env.SMTP_USER;
  // Aceita tanto "email@x.com" quanto "Nome <email@x.com>" em MAIL_FROM.
  const from = configuredFrom.includes('<') ? configuredFrom : `Corvinum <${configuredFrom}>`;
  try {
    await getTransporter().sendMail({
      from,
      to,
      subject: 'Seu código de verificação Corvinum',
      text: `Seu código de verificação é ${code}. Ele expira em 10 minutos. Se você não pediu esse código, pode ignorar este e-mail.`,
      html: `<p>Seu código de verificação é:</p><p style="font-size:28px;font-weight:700;letter-spacing:4px">${code}</p><p>Ele expira em 10 minutos. Se você não pediu esse código, pode ignorar este e-mail.</p>`
    });
  } catch (sendError) {
    // O detalhe real do erro (ex.: autenticação recusada pelo Gmail) fica só no
    // log do servidor — nunca é devolvido ao navegador.
    console.error('Falha ao enviar e-mail de verificação:', sendError.message);
    const error = new Error('Não foi possível enviar o e-mail de verificação. Confira as credenciais de SMTP em server/.env.');
    error.status = 502;
    throw error;
  }
}
