// @resumo: Política de senha única do Vitrinei (8+ caracteres, maiúscula, minúscula, número, especial): checkPassword, isPasswordStrong, passwordProblems, generateTemporaryPassword e detecção de senha fraca/vazada. Lógica pura, testada.

export const PASSWORD_MIN_LENGTH = 8;

export type PasswordRuleKey = 'length' | 'upper' | 'lower' | 'number' | 'special';

export interface PasswordRule {
  key: PasswordRuleKey;
  label: string;
  test: (password: string) => boolean;
}

/** Regras na ordem em que aparecem no checklist. */
export const PASSWORD_RULES: readonly PasswordRule[] = [
  { key: 'length', label: `Mínimo de ${PASSWORD_MIN_LENGTH} caracteres`, test: (p) => p.length >= PASSWORD_MIN_LENGTH },
  { key: 'upper', label: 'Pelo menos uma letra maiúscula', test: (p) => /[A-Z]/.test(p) },
  { key: 'lower', label: 'Pelo menos uma letra minúscula', test: (p) => /[a-z]/.test(p) },
  { key: 'number', label: 'Pelo menos um número', test: (p) => /[0-9]/.test(p) },
  { key: 'special', label: 'Pelo menos um caractere especial', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export type PasswordChecks = Record<PasswordRuleKey, boolean>;

export function checkPassword(password: string): PasswordChecks {
  const value = password ?? '';
  return Object.fromEntries(PASSWORD_RULES.map((r) => [r.key, r.test(value)])) as PasswordChecks;
}

export function isPasswordStrong(password: string): boolean {
  return PASSWORD_RULES.every((r) => r.test(password ?? ''));
}

/** Rótulos das regras que a senha ainda não cumpre (vazio = senha válida). */
export function passwordProblems(password: string): string[] {
  const value = password ?? '';
  return PASSWORD_RULES.filter((r) => !r.test(value)).map((r) => r.label);
}

/** Mensagem curta para erro de campo, ou null se a senha for válida. */
export function passwordErrorMessage(password: string): string | null {
  return isPasswordStrong(password) ? null : 'A senha não atende a todos os requisitos de segurança.';
}

/** O Supabase Auth recusa senhas conhecidas como fracas/vazadas (HIBP). */
export function isWeakPasswordError(message: string | undefined | null): boolean {
  if (!message) return false;
  const m = message.toLowerCase();
  return m.includes('known to be weak') || m.includes('hibp') || m.includes('weak and easy to guess') || m.includes('pwned');
}

const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const DIGITS = '23456789';
const SPECIAL = '!@#$%&*?';

function randomIndex(max: number): number {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
}

/** Senha temporária aleatória (CSPRNG) que sempre cumpre a política. Sem caracteres ambíguos (0/O, 1/l/I). */
export function generateTemporaryPassword(length = 14): string {
  const size = Math.max(length, PASSWORD_MIN_LENGTH);
  const all = UPPER + LOWER + DIGITS + SPECIAL;
  const chars = [
    UPPER[randomIndex(UPPER.length)],
    LOWER[randomIndex(LOWER.length)],
    DIGITS[randomIndex(DIGITS.length)],
    SPECIAL[randomIndex(SPECIAL.length)],
  ];
  while (chars.length < size) chars.push(all[randomIndex(all.length)]);
  // Fisher-Yates para não deixar as quatro primeiras posições previsíveis
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}
