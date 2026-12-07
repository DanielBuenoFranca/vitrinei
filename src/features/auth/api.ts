// @resumo: Única camada de Supabase da feature auth: signInWithPassword, resetPasswordForEmail (redirect /reset-password), updateUser (nova senha e fim da troca forçada), signOut e functions.invoke('create-user') do admin.
import { supabase } from '@/integrations/supabase/client';
import { classifyLoginError, type LoginErrorKind } from './lib/errors';
import type { CreatableRole } from './lib/roles';

export class LoginError extends Error {
  kind: LoginErrorKind;
  constructor(kind: LoginErrorKind, message: string) {
    super(message);
    this.name = 'LoginError';
    this.kind = kind;
  }
}

export async function signInWithPassword(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new LoginError(classifyLoginError(error), error.message);
  return data;
}

/** Devolve o status do erro (ex.: 429) em vez de lançar, para a tela mostrar a mesma mensagem para qualquer e-mail. */
export async function requestPasswordReset(email: string): Promise<{ status?: number }> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  return { status: error?.status };
}

/** Define a nova senha e encerra a troca forçada (must_reset_password) no mesmo update. */
export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password, data: { must_reset_password: false } });
  if (error) throw error;
}

export async function signOutSession() {
  await supabase.auth.signOut();
}

export interface CreateUserInput {
  email: string;
  password: string;
  name?: string;
  phone?: string;
  role: CreatableRole;
}

async function readFunctionError(error: unknown): Promise<string> {
  const context = (error as { context?: unknown } | null)?.context;
  if (context instanceof Response) {
    try {
      const body = await context.clone().json();
      if (typeof body?.error === 'string') return body.error;
    } catch {
      // corpo sem JSON: cai na mensagem genérica abaixo
    }
  }
  return (error as { message?: string } | null)?.message ?? 'Erro desconhecido';
}

/** Cria o usuário pela edge function create-user (só Master). A senha é temporária: o 1º acesso exige troca. */
export async function createUser(input: CreateUserInput): Promise<{ userId: string }> {
  const { data, error } = await supabase.functions.invoke('create-user', {
    body: {
      email: input.email.trim(),
      password: input.password,
      name: input.name?.trim() || undefined,
      phone: input.phone?.trim() || undefined,
      role: input.role,
    },
  });
  if (error) throw new Error(await readFunctionError(error));
  if (!data?.ok || !data.user_id) throw new Error(data?.error ?? 'Não foi possível criar o usuário');
  return { userId: data.user_id as string };
}
