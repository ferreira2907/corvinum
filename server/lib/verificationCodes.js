// Guarda os códigos de verificação de cadastro em memória (o suficiente para
// este projeto local — não há banco de dados). Cada entrada expira sozinha.
const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutos
const RESEND_COOLDOWN_MS = 30 * 1000; // 30 segundos entre reenvios

const codesByEmail = new Map();

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// Cria (ou substitui) o código de um e-mail. Lança erro se pedido cedo demais
// depois do último envio (evita reenvio acidental em sequência).
export function createCode(email) {
  const existing = codesByEmail.get(email);
  if (existing && Date.now() - existing.sentAt < RESEND_COOLDOWN_MS) {
    const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (Date.now() - existing.sentAt)) / 1000);
    const error = new Error(`Aguarde ${waitSeconds} segundos antes de pedir um novo código.`);
    error.status = 429;
    throw error;
  }
  const code = generateCode();
  codesByEmail.set(email, { code, sentAt: Date.now(), expiresAt: Date.now() + CODE_TTL_MS });
  return code;
}

// Confirma um código. Em caso de sucesso, o código é consumido (não pode ser
// reutilizado). Retorna { ok, error }.
export function verifyCode(email, code) {
  const entry = codesByEmail.get(email);
  if (!entry) return { ok: false, error: 'Nenhum código pendente para este e-mail. Peça um novo código.' };
  if (Date.now() > entry.expiresAt) {
    codesByEmail.delete(email);
    return { ok: false, error: 'Esse código expirou. Peça um novo código.' };
  }
  if (entry.code !== String(code).trim()) {
    return { ok: false, error: 'Código incorreto. Confira e tente de novo.' };
  }
  codesByEmail.delete(email);
  return { ok: true };
}
