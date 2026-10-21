import { describe, expect, it } from 'vitest';
import { BRIEFING_FIELDS, isBriefingComplete, normalizeBriefingOverrides, resolveBriefingValues } from './briefing.js';

describe('editable briefing', () => {
  it('updates untouched fields when the conversation changes', () => {
    const overrides = { objetivo: 'Minha edição' };
    expect(resolveBriefingValues({ ambiente: 'Quarto' }, overrides).ambiente).toBe('Quarto');
    const updated = resolveBriefingValues({ ambiente: 'Sala', objetivo: 'Texto da IA' }, overrides);
    expect(updated.ambiente).toBe('Sala');
    expect(updated.objetivo).toBe('Minha edição');
  });

  it('preserves intentional blank edits and rejects malformed saved fields', () => {
    const overrides = normalizeBriefingOverrides({ ambiente: '', objetivo: 42, unknown: 'x' });
    expect(overrides).toEqual({ ambiente: '' });
    expect(resolveBriefingValues({ ambiente: 'Sala' }, overrides).ambiente).toBe('');
  });

  it('does not require manual observations to complete a briefing', () => {
    const values = Object.fromEntries(BRIEFING_FIELDS.map(({ key }) => [key, key === 'observacoes' ? '' : 'Informado']));
    expect(isBriefingComplete(values)).toBe(true);
    expect(isBriefingComplete({ ...values, ambiente: '' })).toBe(false);
  });
});
