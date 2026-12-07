import { describe, expect, it } from 'vitest';
import {
  PASSWORD_MIN_LENGTH,
  checkPassword,
  generateTemporaryPassword,
  isPasswordStrong,
  isWeakPasswordError,
  passwordErrorMessage,
  passwordProblems,
} from './password';

describe('política de senha', () => {
  it('aceita senha com 8+ caracteres, maiúscula, minúscula, número e especial', () => {
    expect(isPasswordStrong('Vitrinei#local1')).toBe(true);
    expect(isPasswordStrong('Ab1!abcd')).toBe(true);
    expect(passwordProblems('Ab1!abcd')).toEqual([]);
    expect(passwordErrorMessage('Ab1!abcd')).toBeNull();
  });

  it('recusa senha curta, mesmo cumprindo as demais regras', () => {
    expect(isPasswordStrong('Ab1!abc')).toBe(false);
    expect(checkPassword('Ab1!abc').length).toBe(false);
  });

  it.each([
    ['sem maiúscula', 'abcdef1!', 'upper'],
    ['sem minúscula', 'ABCDEF1!', 'lower'],
    ['sem número', 'Abcdefg!', 'number'],
    ['sem especial', 'Abcdefg1', 'special'],
  ])('recusa senha %s', (_nome, senha, regra) => {
    expect(isPasswordStrong(senha)).toBe(false);
    const checks = checkPassword(senha);
    expect(checks[regra as keyof typeof checks]).toBe(false);
    expect(passwordProblems(senha)).toHaveLength(1);
    expect(passwordErrorMessage(senha)).not.toBeNull();
  });

  it('trata senha vazia como todas as regras pendentes', () => {
    expect(passwordProblems('')).toHaveLength(5);
    expect(isPasswordStrong('')).toBe(false);
  });

  it('a regra do especial conta espaço e acento como caractere especial', () => {
    expect(checkPassword('Abcdef1 ').special).toBe(true);
    expect(checkPassword('Abcdef1ç').special).toBe(true);
  });
});

describe('senha fraca/vazada do Supabase', () => {
  it('reconhece as mensagens conhecidas', () => {
    expect(isWeakPasswordError('Password is known to be weak and easy to guess, please choose a different one.')).toBe(true);
    expect(isWeakPasswordError('Password found in HIBP database')).toBe(true);
  });

  it('ignora outras mensagens', () => {
    expect(isWeakPasswordError('Invalid login credentials')).toBe(false);
    expect(isWeakPasswordError(undefined)).toBe(false);
  });
});

describe('generateTemporaryPassword', () => {
  it('sempre cumpre a política', () => {
    for (let i = 0; i < 200; i++) {
      expect(isPasswordStrong(generateTemporaryPassword())).toBe(true);
    }
  });

  it('respeita o tamanho pedido e nunca fica abaixo do mínimo', () => {
    expect(generateTemporaryPassword(20)).toHaveLength(20);
    expect(generateTemporaryPassword(2)).toHaveLength(PASSWORD_MIN_LENGTH);
  });

  it('gera valores diferentes a cada chamada', () => {
    const geradas = new Set(Array.from({ length: 50 }, () => generateTemporaryPassword()));
    expect(geradas.size).toBe(50);
  });
});
