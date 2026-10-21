import { describe, expect, it } from 'vitest';
import { buildContextReferences } from './contextReferences.js';
import { createExampleProject } from './exampleProject.js';

describe('conceptual references', () => {
  it('does not infer a style or references from a budget, age or room', () => {
    expect(buildContextReferences({ ambiente: 'Quarto', usuarios: 'Pessoa idosa', orcamento: 'R$ 20 mil' })).toEqual([]);
  });

  it('keeps the exact stated preferences including negations', () => {
    const references = buildContextReferences({ estilo: 'Não quero madeira', prioridades: ['Luz natural'] });
    expect(references.map(item => item.source)).toEqual(['Não quero madeira', 'Luz natural']);
    expect(references.some(item => item.key === 'referencias')).toBe(false);
    expect(references[0].kind).toBe('planes');
  });

  it('only selects a material or lighting motif when explicitly mentioned', () => {
    const references = buildContextReferences({ estilo: 'Madeira clara', prioridades: ['Iluminação da mesa'] });
    expect(references.map(item => item.kind)).toEqual(['grain', 'light']);
    expect(buildContextReferences({ estilo: 'Não quero madeira' })[0].kind).toBe('planes');
  });

  it('does not treat unknown preferences as confirmed', () => {
    expect(buildContextReferences({ estilo: 'cliente ainda não sabe', referencias: ['não se aplica'] })).toEqual([]);
  });

  it('creates an isolated example without shared mutable objects', () => {
    const first = createExampleProject();
    first.context.prioridades.push('Changed');
    expect(createExampleProject().context.prioridades).not.toContain('Changed');
  });
});
