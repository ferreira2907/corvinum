import Anthropic from '@anthropic-ai/sdk';
import { MODEL_NAME } from '../config.js';
import { SYSTEM_PROMPT } from '../prompts/systemPrompt.js';
import { ROTEIRO_LEVANTAMENTO } from '../prompts/roteiro.js';
import { EXEMPLOS_CONVERSA } from '../prompts/exemplos.js';
import { CORVINUM_JSON_SCHEMA, CorvinumResponseSchema } from './schema.js';
import { describeContextForPrompt, mergeContext, normalizePendencias } from '../../shared/context.js';

let client = null;
function getClient() {
  if (!client) client = new Anthropic();
  return client;
}

export function hasApiKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

function buildSystemPrompt(context) {
  return [
    SYSTEM_PROMPT,
    ROTEIRO_LEVANTAMENTO,
    EXEMPLOS_CONVERSA,
    `Contexto já levantado para este projeto (use para não repetir perguntas):\n${describeContextForPrompt(context)}`
  ].join('\n\n---\n\n');
}

function fail(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Ponto único de integração com a Claude API. Recebe o histórico de mensagens
// do projeto e o contexto estruturado atual; devolve a resposta pronta para o
// cliente e o contexto já mesclado e validado, pronto para salvar.
export async function askCorvinum({ messages, context }) {
  if (!hasApiKey()) {
    throw fail('O servidor ainda não tem uma chave da Anthropic configurada (ANTHROPIC_API_KEY em server/.env).', 500);
  }

  let response;
  try {
    response = await getClient().messages.create({
      model: MODEL_NAME,
      max_tokens: 3072,
      system: buildSystemPrompt(context),
      output_config: { format: { type: 'json_schema', schema: CORVINUM_JSON_SCHEMA } },
      messages: messages.map(message => ({
        role: message.sender === 'user' ? 'user' : 'assistant',
        content: message.text
      }))
    });
  } catch (apiError) {
    throw fail(mapAnthropicError(apiError), apiError?.status && apiError.status < 500 ? apiError.status : 502);
  }

  if (response.stop_reason === 'refusal') {
    throw fail('A resposta foi recusada pela Claude. Reformule a última mensagem e tente novamente.', 502);
  }

  const textBlock = response.content?.find(block => block.type === 'text');
  if (!textBlock?.text) {
    throw fail('A Corvinum não retornou texto. Tente novamente.', 502);
  }

  let raw;
  try {
    raw = JSON.parse(textBlock.text);
  } catch {
    throw fail('A Corvinum não conseguiu organizar a resposta no formato esperado. Tente novamente.', 502);
  }

  const parsed = CorvinumResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw fail('A Corvinum retornou uma resposta em formato inválido. Tente novamente.', 502);
  }

  const nextContext = mergeContext(context, parsed.data.contextUpdates);
  nextContext.pendencias = normalizePendencias(parsed.data.pendencias, nextContext.pendencias);

  return { reply: parsed.data.reply, context: nextContext };
}

function mapAnthropicError(apiError) {
  const status = apiError?.status;
  if (status === 401) return 'Chave da Anthropic inválida. Confira ANTHROPIC_API_KEY em server/.env.';
  if (status === 400 || status === 403) return (apiError?.message || 'Não foi possível autorizar a chamada.') + ' Confira a chave, o saldo/billing e o modelo em server/config.js.';
  if (status === 429) return 'O limite de uso da Claude API foi atingido. Aguarde e tente novamente.';
  if (status === 404) return 'Modelo indisponível. Confira MODEL_NAME em server/config.js.';
  return 'A Claude API está indisponível no momento. Tente novamente.';
}
