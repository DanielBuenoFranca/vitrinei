// @resumo: Classifica erros do Supabase Auth no login (429, e-mail não confirmado, credenciais inválidas) e devolve a mensagem em português para a tela.
export type LoginErrorKind = 'rate_limited' | 'email_not_confirmed' | 'invalid_credentials';

interface AuthErrorLike {
  status?: number;
  code?: string;
  message?: string;
}

export function classifyLoginError(error: AuthErrorLike | null | undefined): LoginErrorKind {
  if (error?.status === 429 || error?.code === 'over_request_rate_limit') return 'rate_limited';
  const message = (error?.message ?? '').toLowerCase();
  if (error?.code === 'email_not_confirmed' || message.includes('email not confirmed') || message.includes('email_not_confirmed')) {
    return 'email_not_confirmed';
  }
  // Mensagem genérica de propósito: não revela se o e-mail existe.
  return 'invalid_credentials';
}

export const LOGIN_ERROR_MESSAGES: Record<LoginErrorKind, string> = {
  rate_limited: 'Muitas tentativas de login. Aguarde alguns minutos e tente de novo.',
  email_not_confirmed: 'Seu e-mail ainda não foi confirmado.',
  invalid_credentials: 'E-mail ou senha incorretos. Confira os dados e tente de novo.',
};

/** Mensagem em português para erro do Supabase ao definir a nova senha (nunca expõe o texto em inglês). */
export function passwordUpdateErrorMessage(error: AuthErrorLike | null | undefined): string {
  const message = (error?.message ?? '').toLowerCase();
  if (error?.code === 'same_password' || message.includes('different from the old password')) {
    return 'A nova senha precisa ser diferente da senha atual.';
  }
  if (error?.code === 'weak_password' || message.includes('known to be weak') || message.includes('hibp') || message.includes('weak and easy to guess')) {
    return 'Esta senha foi identificada como fraca ou vazada em outros sites. Escolha uma senha diferente.';
  }
  if (error?.status === 429 || error?.code === 'over_request_rate_limit') {
    return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
  }
  if (error?.code === 'session_not_found' || message.includes('session missing') || message.includes('jwt')) {
    return 'Sua sessão expirou. Peça um novo link de recuperação.';
  }
  return 'Não foi possível atualizar a senha. Tente de novo.';
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
