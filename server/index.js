import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { PORT } from './config.js';
import { askCorvinum, hasApiKey } from './lib/anthropic.js';
import { normalizeContext } from '../shared/context.js';
import { hasMailConfig, sendVerificationEmail } from './lib/mailer.js';
import { createCode, verifyCode } from './lib/verificationCodes.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Nunca devolve credenciais — só se estão configuradas ou não.
app.get('/api/status', (_req, res) => {
  res.json({ ok: true, hasKey: hasApiKey(), hasMail: hasMailConfig() });
});

app.post('/api/chat', async (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : null;
  if (!messages || !messages.length) {
    res.status(400).json({ error: 'Nenhuma mensagem enviada.' });
    return;
  }
  const validMessages = messages.every(msg => msg && typeof msg.text === 'string' && ['user', 'bot'].includes(msg.sender));
  if (!validMessages) {
    res.status(400).json({ error: 'Formato de mensagens inválido.' });
    return;
  }
  const context = normalizeContext(req.body?.context);

  try {
    const result = await askCorvinum({ messages, context });
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || 'Erro inesperado no servidor.' });
  }
});

app.post('/api/auth/send-code', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!EMAIL_PATTERN.test(email)) {
    res.status(400).json({ error: 'E-mail inválido.' });
    return;
  }
  try {
    const code = createCode(email);
    await sendVerificationEmail(email, code);
    res.json({ ok: true });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || 'Não foi possível enviar o código.' });
  }
});

app.post('/api/auth/verify-code', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  if (!email || !code) {
    res.status(400).json({ error: 'Informe e-mail e código.' });
    return;
  }
  const result = verifyCode(email, code);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ ok: true });
});

// Serve o build de produção (npm run build), se existir, para permitir rodar
// tudo por este único servidor fora do modo de desenvolvimento do Vite.
app.use(express.static(distDir));
app.get(/^\/(?!api\/).*/, (_req, res, next) => {
  res.sendFile(path.join(distDir, 'index.html'), err => { if (err) next(); });
});

app.listen(PORT, () => {
  console.log(`Servidor da Corvinum rodando em http://localhost:${PORT}`);
  if (!hasApiKey()) {
    console.warn('Aviso: ANTHROPIC_API_KEY não configurada. Copie server/.env.example para server/.env e preencha sua chave.');
  }
  if (!hasMailConfig()) {
    console.warn('Aviso: envio de e-mail não configurado (SMTP_HOST/SMTP_USER/SMTP_PASS em server/.env). O código de verificação de cadastro não vai funcionar.');
  }
});
