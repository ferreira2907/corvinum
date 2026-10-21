const API_BASE = import.meta.env.VITE_API_BASE || '/api';

async function postJson(path, body) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
  } catch {
    throw new Error('Não foi possível conectar à Corvinum. Confira sua conexão e tente novamente em alguns instantes.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.error || 'Não foi possível completar a operação.';
    if (/SMTP_HOST\/SMTP_USER\/SMTP_PASS|credenciais de SMTP em server\/\.env/.test(message)) {
      throw new Error('O envio do código por e-mail está indisponível no momento. Tente novamente mais tarde.');
    }
    throw new Error(message);
  }
  return data;
}

export function sendVerificationCode(email) {
  return postJson('/auth/send-code', { email });
}

export function verifyVerificationCode(email, code) {
  return postJson('/auth/verify-code', { email, code });
}
