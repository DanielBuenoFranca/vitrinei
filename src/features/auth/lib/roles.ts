// @resumo: Papéis que o Master pode atribuir ao criar usuário (master, admin, client, provider, mixed) com rótulos; mesma lista validada na edge function create-user.
export const CREATABLE_ROLES = ['client', 'provider', 'mixed', 'admin', 'master'] as const;

export type CreatableRole = (typeof CREATABLE_ROLES)[number];

export const ROLE_LABELS: Record<CreatableRole, string> = {
  client: 'Comprador',
  provider: 'Prestador',
  mixed: 'Prestador + Comprador',
  admin: 'Admin',
  master: 'Master',
};

export function isCreatableRole(value: string): value is CreatableRole {
  return (CREATABLE_ROLES as readonly string[]).includes(value);
}
