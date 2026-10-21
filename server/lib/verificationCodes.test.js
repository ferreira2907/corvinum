import { describe, expect, it } from 'vitest';
import { createCode, verifyCode } from './verificationCodes.js';

function uniqueEmail() {
  return `teste-${Math.random().toString(36).slice(2)}@exemplo.com`;
}

describe('verificationCodes', () => {
  it('gera um código de 6 dígitos e confirma com sucesso', () => {
    const email = uniqueEmail();
    const code = createCode(email);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyCode(email, code)).toEqual({ ok: true });
  });

  it('rejeita um código incorreto sem consumir o código válido', () => {
    const email = uniqueEmail();
    const code = createCode(email);
    expect(verifyCode(email, '000000').ok).toBe(false);
    // o código correto ainda deve funcionar depois de uma tentativa errada
    expect(verifyCode(email, code)).toEqual({ ok: true });
  });

  it('um código só pode ser usado uma vez', () => {
    const email = uniqueEmail();
    const code = createCode(email);
    expect(verifyCode(email, code).ok).toBe(true);
    expect(verifyCode(email, code).ok).toBe(false);
  });

  it('rejeita quando não há nenhum código pendente para o e-mail', () => {
    const result = verifyCode(uniqueEmail(), '123456');
    expect(result.ok).toBe(false);
  });

  it('bloqueia reenvio imediato (cooldown) para o mesmo e-mail', () => {
    const email = uniqueEmail();
    createCode(email);
    expect(() => createCode(email)).toThrow(/aguarde/i);
  });
});
