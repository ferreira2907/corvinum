import { describe, expect, it } from 'vitest';
import { createEmptyContext, mergeContext, normalizeContext, normalizePendencias } from './context.js';

describe('createEmptyContext', () => {
  it('cria todos os campos como null ou lista vazia', () => {
    const context = createEmptyContext();
    expect(context.tipoProjeto).toBeNull();
    expect(context.orcamento).toBeNull();
    expect(context.prioridades).toEqual([]);
    expect(context.pendencias).toEqual([]);
  });
});

describe('normalizeContext', () => {
  it('preenche um contexto vazio a partir de lixo/null (projeto antigo sem contexto)', () => {
    expect(normalizeContext(null)).toEqual(createEmptyContext());
    expect(normalizeContext(undefined)).toEqual(createEmptyContext());
    expect(normalizeContext('não é um objeto')).toEqual(createEmptyContext());
  });

  it('descarta campos desconhecidos e tipos incorretos, mantendo os válidos', () => {
    const result = normalizeContext({ ambiente: 'quarto', orcamento: 123, prioridades: ['armazenamento', 42, ''], campoInventado: 'x' });
    expect(result.ambiente).toBe('quarto');
    expect(result.orcamento).toBeNull(); // não é string, é descartado
    expect(result.prioridades).toEqual(['armazenamento']);
    expect(result.campoInventado).toBeUndefined();
  });
});

describe('mergeContext', () => {
  it('uma atualização parcial não apaga campos que não vieram na atualização', () => {
    const current = mergeContext(createEmptyContext(), { ambiente: 'quarto', orcamento: 'até R$ 20.000' });
    const next = mergeContext(current, { objetivo: 'melhorar o armazenamento' });
    expect(next.ambiente).toBe('quarto');
    expect(next.orcamento).toBe('até R$ 20.000');
    expect(next.objetivo).toBe('melhorar o armazenamento');
  });

  it('uma correção explícita (novo valor de texto) sobrescreve o campo anterior', () => {
    const current = mergeContext(createEmptyContext(), { orcamento: 'até R$ 20.000' });
    const next = mergeContext(current, { orcamento: 'até R$ 30.000' });
    expect(next.orcamento).toBe('até R$ 30.000');
  });

  it('preserva qualificadores como "aproximadamente" e "até" (são só texto)', () => {
    const next = mergeContext(createEmptyContext(), { dimensoes: 'aproximadamente 3x4 metros' });
    expect(next.dimensoes).toBe('aproximadamente 3x4 metros');
  });

  it('ignora quando a IA copia de volta o texto de "campo vazio" do prompt como se fosse um valor', () => {
    const current = mergeContext(createEmptyContext(), { orcamento: 'até R$ 20.000' });
    const next = mergeContext(current, { orcamento: '[[vazio]]', acessibilidade: 'não informado ainda' });
    expect(next.orcamento).toBe('até R$ 20.000'); // não foi sobrescrito por um eco
    expect(next.acessibilidade).toBeNull();
  });

  it('itens de lista se somam sem duplicar', () => {
    const current = mergeContext(createEmptyContext(), { prioridades: ['armazenamento'] });
    const next = mergeContext(current, { prioridades: ['iluminação', 'armazenamento'] });
    expect(next.prioridades).toEqual(['armazenamento', 'iluminação']);
  });

  it('uma atualização vazia ou inválida não altera nada', () => {
    const current = mergeContext(createEmptyContext(), { ambiente: 'quarto' });
    expect(mergeContext(current, {})).toEqual(current);
    expect(mergeContext(current, null)).toEqual(current);
  });

  it('não mistura contextos de dois projetos diferentes (cada merge é independente)', () => {
    const empty = createEmptyContext();
    const projetoA = mergeContext(empty, { ambiente: 'quarto' });
    const projetoB = mergeContext(empty, { ambiente: 'cozinha' });
    expect(projetoA.ambiente).toBe('quarto');
    expect(projetoB.ambiente).toBe('cozinha');
  });
});

describe('normalizePendencias', () => {
  it('substitui a lista de pendências (não acumula) quando a IA devolve uma lista válida', () => {
    const result = normalizePendencias(['orçamento ainda não informado'], ['pendência antiga']);
    expect(result).toEqual(['orçamento ainda não informado']);
  });

  it('mantém a lista anterior se a IA não devolver uma lista válida (resposta malformada)', () => {
    const fallback = ['orçamento ainda não informado'];
    expect(normalizePendencias(null, fallback)).toEqual(fallback);
    expect(normalizePendencias('texto solto', fallback)).toEqual(fallback);
  });
});
