import { afterEach, describe, expect, it, vi } from 'vitest';
import { getBotResponse, getStatus } from './claude.js';
import { sendVerificationCode, verifyVerificationCode } from './auth.js';

afterEach(() => vi.unstubAllGlobals());

function mockError(message) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: message }) }));
}

describe('client service feedback', () => {
  it('shows a helpful message when the conversation credential is missing', async () => {
    mockError('O servidor ainda não tem uma chave da Anthropic configurada (ANTHROPIC_API_KEY em server/.env).');
    await expect(getBotResponse([], {})).rejects.toThrow('Explore o projeto de exemplo');
  });

  it('keeps useful conversation errors intact', async () => {
    mockError('O limite de uso da Claude API foi atingido. Aguarde e tente novamente.');
    await expect(getBotResponse([], {})).rejects.toThrow('O limite de uso da Claude API foi atingido. Aguarde e tente novamente.');
  });

  it('removes terminal instructions from network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(getBotResponse([], {})).rejects.toThrow('Confira sua conexão');
    await expect(sendVerificationCode('cliente@example.com')).rejects.toThrow('Confira sua conexão');
  });

  it('keeps code validation errors and hides service configuration details', async () => {
    mockError('Código incorreto. Confira e tente de novo.');
    await expect(verifyVerificationCode('cliente@example.com', '123456')).rejects.toThrow('Código incorreto. Confira e tente de novo.');
    mockError('O servidor ainda não tem envio de e-mail configurado (SMTP_HOST/SMTP_USER/SMTP_PASS em server/.env).');
    await expect(sendVerificationCode('cliente@example.com')).rejects.toThrow('O envio do código por e-mail está indisponível');
  });

  it('allows status requests to be cancelled when the view closes', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true, hasKey: true }) }));
    const controller = new AbortController();
    await expect(getStatus({ signal: controller.signal })).resolves.toEqual({ ok: true, hasKey: true });
    expect(fetch).toHaveBeenCalledWith('/api/status', { signal: controller.signal });
  });
});
