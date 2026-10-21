import { describe, expect, it } from 'vitest';
import { CorvinumResponseSchema } from './schema.js';

describe('CorvinumResponseSchema', () => {
  it('aceita uma resposta válida e completa', () => {
    const result = CorvinumResponseSchema.safeParse({
      reply: 'Entendi, vamos falar do armazenamento primeiro.',
      contextUpdates: { ambiente: 'quarto', prioridades: ['armazenamento'] },
      pendencias: ['orçamento ainda não informado']
    });
    expect(result.success).toBe(true);
  });

  it('aceita contextUpdates vazio (nenhuma mudança nesta rodada)', () => {
    const result = CorvinumResponseSchema.safeParse({
      reply: 'Pode me contar mais sobre isso?',
      contextUpdates: {},
      pendencias: []
    });
    expect(result.success).toBe(true);
  });

  it('rejeita uma resposta sem o texto para o cliente (reply ausente)', () => {
    const result = CorvinumResponseSchema.safeParse({
      contextUpdates: {},
      pendencias: []
    });
    expect(result.success).toBe(false);
  });

  it('rejeita quando contextUpdates traz um campo desconhecido com tipo incompatível', () => {
    const result = CorvinumResponseSchema.safeParse({
      reply: 'ok',
      contextUpdates: { orcamento: 12345 }, // deveria ser string ou null, não número
      pendencias: []
    });
    expect(result.success).toBe(false);
  });

  it('rejeita quando pendencias não é uma lista de strings', () => {
    const result = CorvinumResponseSchema.safeParse({
      reply: 'ok',
      contextUpdates: {},
      pendencias: 'orçamento pendente'
    });
    expect(result.success).toBe(false);
  });
});
