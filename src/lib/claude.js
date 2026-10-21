// Ponto único de integração com a Corvinum no frontend. A chamada real à
// Claude API acontece no servidor (server/lib/anthropic.js) — o navegador
// nunca tem a chave da API, só fala com o backend local.
const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export async function getStatus({ signal } = {}) {
  try {
    const response = await fetch(`${API_BASE}/status`, { signal });
    if (!response.ok) return { ok: false, hasKey: false };
    return await response.json();
  } catch {
    return { ok: false, hasKey: false };
  }
}

// Envia o histórico da conversa e o contexto estruturado do projeto; recebe de
// volta a resposta pronta para exibir e o contexto já mesclado e validado.
export async function getBotResponse(messages, context) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ messages, context })
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const message = data?.error || 'A Corvinum está indisponível no momento. Tente novamente.';
      if (/ANTHROPIC_API_KEY|Chave da Anthropic inválida|Confira a chave, o saldo\/billing e o modelo|Confira MODEL_NAME/.test(message)) {
        throw new Error('A conversa com IA ainda não está disponível. Explore o projeto de exemplo ou tente novamente mais tarde.');
      }
      throw new Error(message);
    }
    if (!data?.reply || !data?.context) {
      throw new Error('A Corvinum não retornou uma resposta válida. Tente novamente.');
    }
    return data;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('A resposta demorou demais. Tente novamente.');
    if (error instanceof TypeError) throw new Error('Não foi possível conectar à Corvinum. Confira sua conexão e tente novamente em alguns instantes.');
    throw error;
  } finally { clearTimeout(timeout); }
}
