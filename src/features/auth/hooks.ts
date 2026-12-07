// @resumo: Hooks React Query da feature auth: useLogin, useRequestPasswordReset, useUpdatePassword e useCreateUser sobre o api.ts.
import { useMutation } from '@tanstack/react-query';
import { createUser, requestPasswordReset, signInWithPassword, updatePassword } from './api';

export function useLogin() {
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => signInWithPassword(email, password),
  });
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: (email: string) => requestPasswordReset(email) });
}

export function useUpdatePassword() {
  return useMutation({ mutationFn: (password: string) => updatePassword(password) });
}

export function useCreateUser() {
  return useMutation({ mutationFn: createUser });
}
