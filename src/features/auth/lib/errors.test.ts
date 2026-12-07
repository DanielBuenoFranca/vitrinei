import { describe, expect, it } from 'vitest';
import { EMAIL_PATTERN, classifyLoginError, passwordUpdateErrorMessage } from './errors';

describe('classifyLoginError', () => {
  it('429 vira limite de tentativas', () => {
    expect(classifyLoginError({ status: 429, message: 'x' })).toBe('rate_limited');
  });

  it('e-mail não confirmado, por mensagem ou por código', () => {
    expect(classifyLoginError({ status: 400, message: 'Email not confirmed' })).toBe('email_not_confirmed');
    expect(classifyLoginError({ code: 'email_not_confirmed' })).toBe('email_not_confirmed');
  });

  it('qualquer outro erro é credencial inválida, sem distinguir e-mail inexistente', () => {
    expect(classifyLoginError({ status: 400, message: 'Invalid login credentials' })).toBe('invalid_credentials');
    expect(classifyLoginError(null)).toBe('invalid_credentials');
  });
});

describe('passwordUpdateErrorMessage', () => {
  it('traduz senha igual à atual', () => {
    expect(passwordUpdateErrorMessage({ code: 'same_password', message: 'New password should be different from the old password.' })).toMatch(/diferente da senha atual/);
  });

  it('traduz senha fraca/vazada', () => {
    expect(passwordUpdateErrorMessage({ message: 'Password is known to be weak and easy to guess' })).toMatch(/fraca ou vazada/);
  });

  it('nunca devolve texto em inglês para erro desconhecido', () => {
    expect(passwordUpdateErrorMessage({ message: 'Some unexpected failure' })).toBe('Não foi possível atualizar a senha. Tente de novo.');
  });
});

describe('EMAIL_PATTERN', () => {
  it('valida formato básico', () => {
    expect(EMAIL_PATTERN.test('cliente@vitrinei.local')).toBe(true);
    expect(EMAIL_PATTERN.test('sem-arroba')).toBe(false);
    expect(EMAIL_PATTERN.test('a@b')).toBe(false);
  });
});
