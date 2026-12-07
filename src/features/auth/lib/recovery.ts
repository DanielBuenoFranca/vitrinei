// @resumo: Guarda no sessionStorage que a página abriu por link de recuperação de senha (hash type=recovery), antes de o client Supabase limpar o hash; importado no main.tsx como efeito colateral.
const KEY = 'vitrinei:recovery-pending';

/** Chamado no carregamento da página, antes do client Supabase consumir (e apagar) o hash da URL. */
export function captureRecoveryFromUrl(): void {
  if (typeof window === 'undefined') return;
  if (window.location.hash.includes('type=recovery')) {
    sessionStorage.setItem(KEY, '1');
  }
}

export function isRecoveryPending(): boolean {
  return typeof window !== 'undefined' && sessionStorage.getItem(KEY) === '1';
}

export function clearRecoveryPending(): void {
  if (typeof window !== 'undefined') sessionStorage.removeItem(KEY);
}

captureRecoveryFromUrl();
