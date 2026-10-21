import { z } from 'zod';
import { TEXT_FIELDS, LIST_FIELDS } from '../../shared/context.js';

// Formato que a Claude deve devolver a cada rodada: a mensagem para o cliente,
// separada das atualizações de contexto e das pendências. Isso é o que
// permite nunca mostrar JSON bruto no chat e validar tudo antes de salvar.
//
// Dois schemas derivados da mesma lista de campos, para não ficarem fora de sincronia:
// - CORVINUM_JSON_SCHEMA: enviado à API (output_config.format) para forçar o formato de saída.
// - CorvinumResponseSchema (Zod): valida o que realmente voltou antes de salvar no projeto.

const contextUpdatesProperties = {};
const contextUpdatesRequired = [];
TEXT_FIELDS.forEach(field => {
  contextUpdatesProperties[field] = { type: ['string', 'null'], description: `Novo valor de "${field}", ou null se não mudou nesta rodada.` };
  contextUpdatesRequired.push(field);
});
LIST_FIELDS.forEach(field => {
  contextUpdatesProperties[field] = { type: 'array', items: { type: 'string' }, description: `Itens novos para "${field}" nesta rodada (lista vazia se nenhum).` };
  contextUpdatesRequired.push(field);
});

export const CORVINUM_JSON_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'Mensagem em português, em texto natural, para ser exibida ao cliente no chat. Nunca inclua JSON aqui.'
    },
    contextUpdates: {
      type: 'object',
      properties: contextUpdatesProperties,
      required: contextUpdatesRequired,
      additionalProperties: false
    },
    pendencias: {
      type: 'array',
      items: { type: 'string' },
      description: 'Lista atual completa de perguntas/pendências ainda em aberto para este projeto.'
    }
  },
  required: ['reply', 'contextUpdates', 'pendencias'],
  additionalProperties: false
};

const textField = z.string().trim().min(1).nullable().optional();
const listField = z.array(z.string().trim().min(1)).optional();

const contextUpdatesShape = {};
TEXT_FIELDS.forEach(field => { contextUpdatesShape[field] = textField; });
LIST_FIELDS.forEach(field => { contextUpdatesShape[field] = listField; });

export const CorvinumResponseSchema = z.object({
  reply: z.string().min(1),
  contextUpdates: z.object(contextUpdatesShape),
  pendencias: z.array(z.string().trim().min(1))
});
