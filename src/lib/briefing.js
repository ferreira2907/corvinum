// Liga o formulário de briefing (editável à mão) ao contexto estruturado que
// a Corvinum vai preenchendo durante a conversa. Cada campo do formulário
// corresponde a um campo do contexto, exceto "observacoes", que é sempre
// manual.
export const BRIEFING_FIELDS = [
  { key: 'tipoProjeto', label: 'Tipo de projeto' },
  { key: 'ambiente', label: 'Ambiente' },
  { key: 'objetivo', label: 'Objetivo' },
  { key: 'usuarios', label: 'Usuários do espaço' },
  { key: 'problemasAtuais', label: 'Problemas atuais' },
  { key: 'localizacao', label: 'Localização' },
  { key: 'dimensoes', label: 'Dimensões aproximadas' },
  { key: 'orcamento', label: 'Orçamento' },
  { key: 'prazo', label: 'Prazo' },
  { key: 'prioridades', label: 'Prioridades' },
  { key: 'estilo', label: 'Estilo' },
  { key: 'referencias', label: 'Referências' },
  { key: 'elementosMantidos', label: 'Elementos que devem permanecer' },
  { key: 'restricoes', label: 'Restrições' },
  { key: 'acessibilidade', label: 'Acessibilidade' },
  { key: 'sustentabilidade', label: 'Sustentabilidade' },
  { key: 'observacoes', label: 'Observações' }
];

// Sugestão inicial para cada campo, a partir do contexto já levantado na
// conversa. Só é usada quando o campo ainda não foi editado manualmente —
// gerar de novo nunca sobrescreve o que a pessoa já digitou.
export function deriveBriefingDefaults(context) {
  const defaults = {};
  BRIEFING_FIELDS.forEach(({ key }) => {
    if (key === 'observacoes') { defaults[key] = ''; return; }
    const value = context?.[key];
    defaults[key] = Array.isArray(value) ? value.join('; ') : (value || '');
  });
  return defaults;
}

// Only explicit edits are persisted. An intentional empty string is an edit,
// while a missing key keeps following the latest conversation context.
export function resolveBriefingValues(context, overrides = {}) {
  const defaults = deriveBriefingDefaults(context);
  return Object.fromEntries(BRIEFING_FIELDS.map(({ key }) => [
    key, typeof overrides[key] === 'string' ? overrides[key] : defaults[key]
  ]));
}

export function normalizeBriefingOverrides(raw) {
  return Object.fromEntries(BRIEFING_FIELDS
    .filter(({ key }) => typeof raw?.[key] === 'string')
    .map(({ key }) => [key, raw[key]]));
}

export function isBriefingComplete(values) {
  return BRIEFING_FIELDS.filter(({ key }) => key !== 'observacoes')
    .every(({ key }) => typeof values[key] === 'string' && values[key].trim());
}

export function buildBriefingText(title, values, pendencias) {
  const fieldLines = BRIEFING_FIELDS
    .map(({ key, label }) => `${label}: ${values[key]?.trim() || 'Não informado'}`)
    .join('\n\n');
  const pendenciasText = pendencias?.length
    ? pendencias.map(item => `- ${item}`).join('\n')
    : 'Nenhuma pendência registrada até o momento.';
  return `CORVINUM — Briefing do Projeto\n${title}\n\n${fieldLines}\n\nPendências ainda em aberto:\n${pendenciasText}\n\nBriefing preliminar baseado nas informações do cliente. As informações e decisões técnicas devem ser revisadas pelo arquiteto.`;
}
