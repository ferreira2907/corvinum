const EMPTY_VALUES = /^(cliente ainda não sabe|não se aplica|não informado|a definir)$/i;

function confirmed(value) {
  const text = Array.isArray(value) ? value.filter(item => typeof item === 'string').join('; ') : value;
  return typeof text === 'string' && text.trim() && !EMPTY_VALUES.test(text.trim()) ? text.trim() : '';
}

function visualMotif(source, fallback) {
  // When a preference contains a negation, keep a neutral composition: a
  // keyword alone must never turn "não quero madeira" into a wood reference.
  if (/\b(não|nao|sem|evitar|evite)\b/i.test(source)) return fallback;
  if (/madeira/i.test(source)) return 'grain';
  if (/luz natural|ilumina[çc][ãa]o/i.test(source)) return 'light';
  if (/org[âa]nic|curvas/i.test(source)) return 'curves';
  return fallback;
}

export function buildContextReferences(context = {}) {
  return [
    { key: 'estilo', title: 'Atmosfera & expressão', label: 'Estilo informado', kind: 'planes', source: confirmed(context.estilo) },
    { key: 'prioridades', title: 'Usos & prioridades', label: 'Prioridades informadas', kind: 'modules', source: confirmed(context.prioridades) },
    { key: 'referencias', title: 'Seu repertório', label: 'Referências informadas', kind: 'layers', source: confirmed(context.referencias) }
  ].filter(reference => reference.source)
    .map(reference => ({ ...reference, kind: visualMotif(reference.source, reference.kind) }));
}
