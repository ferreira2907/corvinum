// Estrutura de contexto de um projeto (contextoProjeto) e as regras para
// atualizá-la de forma segura. Usado tanto pelo servidor (para mesclar o que
// a Claude retorna) quanto pelo frontend (para criar projetos novos e migrar
// projetos antigos que ainda não tinham essa estrutura).

// Campos de texto livre. Além do texto normal, podem conter os valores-sentinela
// abaixo para diferenciar "ainda não perguntado" de "perguntado, mas sem resposta".
export const TEXT_FIELDS = [
  'tipoProjeto', 'ambiente', 'objetivo', 'usuarios', 'localizacao',
  'dimensoes', 'orcamento', 'prazo', 'estilo', 'acessibilidade', 'sustentabilidade'
];

// Campos de lista: itens novos se somam aos já registrados (não substituem).
export const LIST_FIELDS = [
  'problemasAtuais', 'prioridades', 'referencias', 'elementosMantidos', 'restricoes'
];

// Valores-sentinela: usados no lugar de um texto real quando o cliente foi
// perguntado mas a resposta não é uma informação concreta.
export const CLIENTE_NAO_SABE = 'cliente ainda não sabe';
export const NAO_SE_APLICA = 'não se aplica';

export function createEmptyContext() {
  const context = { pendencias: [] };
  TEXT_FIELDS.forEach(field => { context[field] = null; });
  LIST_FIELDS.forEach(field => { context[field] = []; });
  return context;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

// A Claude às vezes copia de volta o texto usado para descrever um campo vazio
// no prompt (ex.: "não informado ainda") como se fosse um valor de verdade.
// Esses ecos são tratados como "nenhuma mudança", nunca como um valor real.
// Checagem por trecho (não por igualdade exata): o modelo varia pontuação e
// palavras ao redor, então procurar a frase-chave dentro do texto é mais
// confiável do que comparar a frase inteira.
const PLACEHOLDER_ECHO_SNIPPETS = ['[[vazio]]', 'nao informado', 'informacao registrada'];
function isPlaceholderEcho(value) {
  const normalized = value.trim().toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, ''); // remove acentos (não -> nao)
  return PLACEHOLDER_ECHO_SNIPPETS.some(snippet => normalized.includes(snippet));
}

// Sanitiza um objeto qualquer (ex.: vindo do localStorage) para o formato válido,
// descartando campos desconhecidos e tipos incorretos.
export function normalizeContext(raw) {
  const context = createEmptyContext();
  if (!raw || typeof raw !== 'object') return context;
  TEXT_FIELDS.forEach(field => {
    if (isNonEmptyString(raw[field]) && !isPlaceholderEcho(raw[field])) context[field] = raw[field].trim();
  });
  LIST_FIELDS.forEach(field => {
    if (Array.isArray(raw[field])) {
      context[field] = raw[field].filter(isNonEmptyString).map(item => item.trim());
    }
  });
  if (Array.isArray(raw.pendencias)) {
    context.pendencias = raw.pendencias.filter(isNonEmptyString).map(item => item.trim());
  }
  return context;
}

// Mescla uma atualização parcial (o que a Claude retornou nesta rodada) no
// contexto existente. Um campo ausente ou vazio na atualização nunca apaga o
// que já estava salvo — só campos explicitamente preenchidos mudam algo.
// Listas recebem itens novos por cima dos existentes (sem duplicar), texto é
// substituído (correções explícitas devem sobrescrever o valor anterior).
export function mergeContext(current, updates) {
  const base = current && typeof current === 'object' ? current : createEmptyContext();
  const next = { ...createEmptyContext(), ...base };
  if (!updates || typeof updates !== 'object') return next;

  TEXT_FIELDS.forEach(field => {
    if (isNonEmptyString(updates[field]) && !isPlaceholderEcho(updates[field])) next[field] = updates[field].trim();
  });

  LIST_FIELDS.forEach(field => {
    if (!Array.isArray(updates[field])) return;
    const incoming = updates[field].filter(isNonEmptyString).map(item => item.trim());
    if (!incoming.length) return;
    const merged = Array.isArray(next[field]) ? [...next[field]] : [];
    incoming.forEach(item => { if (!merged.includes(item)) merged.push(item); });
    next[field] = merged;
  });

  return next;
}

// Pendências não se acumulam: a IA devolve a lista atual completa de perguntas
// em aberto a cada rodada, e essa lista substitui a anterior.
export function normalizePendencias(raw, fallback = []) {
  if (Array.isArray(raw)) {
    return raw.filter(isNonEmptyString).map(item => item.trim());
  }
  return Array.isArray(fallback) ? fallback : [];
}

const FIELD_LABELS = {
  tipoProjeto: 'Tipo de projeto',
  ambiente: 'Ambiente',
  objetivo: 'Objetivo',
  usuarios: 'Usuários do espaço',
  problemasAtuais: 'Problemas atuais',
  localizacao: 'Localização',
  dimensoes: 'Dimensões aproximadas',
  orcamento: 'Orçamento',
  prazo: 'Prazo',
  prioridades: 'Prioridades',
  estilo: 'Estilo e referências visuais',
  referencias: 'Referências',
  elementosMantidos: 'Elementos que devem permanecer',
  restricoes: 'Restrições',
  acessibilidade: 'Acessibilidade',
  sustentabilidade: 'Sustentabilidade'
};

// Gera um resumo curto e legível do contexto atual, para incluir no prompt e
// dar à Claude memória do que já foi levantado (sem precisar reenviar o
// histórico inteiro de forma estruturada).
export function describeContextForPrompt(context) {
  const ctx = normalizeContext(context);
  const lines = [];
  TEXT_FIELDS.forEach(field => {
    const value = ctx[field];
    lines.push(`- ${FIELD_LABELS[field]}: ${value ? value : '[[vazio]]'}`);
  });
  LIST_FIELDS.forEach(field => {
    const value = ctx[field];
    lines.push(`- ${FIELD_LABELS[field]}: ${value.length ? value.join('; ') : '[[vazio]]'}`);
  });
  lines.push(`- Pendências já identificadas: ${ctx.pendencias.length ? ctx.pendencias.join('; ') : 'nenhuma registrada ainda'}`);
  return lines.join('\n');
}
