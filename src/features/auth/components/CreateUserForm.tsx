// @resumo: CreateUserForm (admin/Master): nome, e-mail, telefone, papel (lista permitida) e senha temporária (com gerador e checklist da política) que chama create-user; o primeiro acesso exige troca de senha.
import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, Wand2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { maskPhone } from '@/lib/masks';
import { cn } from '@/lib/utils';
import { FormField } from './FormField';
import { PasswordChecklist } from './PasswordChecklist';
import { PasswordField } from './PasswordField';
import { useCreateUser } from '../hooks';
import { EMAIL_PATTERN } from '../lib/errors';
import { generateTemporaryPassword, isPasswordStrong } from '../lib/password';
import { ROLE_LABELS, type CreatableRole } from '../lib/roles';

interface CreateUserFormProps {
  onCreated: (userId: string) => void;
  onCancel?: () => void;
  /** Papéis oferecidos no formulário (padrão: sem master). */
  roles?: readonly CreatableRole[];
  defaultRole?: CreatableRole;
}

const DEFAULT_ROLES: readonly CreatableRole[] = ['client', 'provider', 'mixed', 'admin'];

type Errors = { email?: string; password?: string; role?: string };

export function CreateUserForm({ onCreated, onCancel, roles = DEFAULT_ROLES, defaultRole = 'client' }: CreateUserFormProps) {
  const create = useCreateUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<CreatableRole>(defaultRole);
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const next: Errors = {};
    if (!email.trim()) next.email = 'Informe o e-mail.';
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Informe um e-mail válido.';
    if (!isPasswordStrong(password)) next.password = 'A senha temporária não atende a todos os requisitos.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      const { userId } = await create.mutateAsync({ email, password, name, phone, role });
      onCreated(userId);
    } catch (err) {
      setServerError((err as Error)?.message || 'Não foi possível criar o usuário.');
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}
      <FormField label="Nome" name="name" autoComplete="off" placeholder="Nome do usuário" value={name} onChange={(e) => setName(e.target.value)} />
      <FormField
        label="E-mail"
        type="email"
        name="email"
        autoComplete="off"
        inputMode="email"
        required
        placeholder="email@exemplo.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <FormField
        label="Telefone"
        type="tel"
        name="phone"
        autoComplete="off"
        inputMode="tel"
        placeholder="(00) 00000-0000"
        value={phone}
        onChange={(e) => setPhone(maskPhone(e.target.value))}
      />

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium leading-none">
          Perfil de acesso{' '}
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        </legend>
        <div role="radiogroup" aria-label="Perfil de acesso" className="grid grid-cols-2 gap-2 pt-1.5">
          {roles.map((r) => {
            const selected = role === r;
            return (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setRole(r)}
                className={cn(
                  'min-h-10 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  selected ? 'border-primary bg-primary/10 ring-2 ring-primary/30' : 'border-border hover:border-primary/40',
                )}
              >
                {ROLE_LABELS[r]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <PasswordField
          label="Senha temporária"
          name="temporary-password"
          autoComplete="new-password"
          required
          hint="O usuário será obrigado a trocar esta senha no primeiro acesso."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => setPassword(generateTemporaryPassword())}>
          <Wand2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Gerar senha temporária
        </Button>
        <PasswordChecklist password={password} />
      </div>

      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={create.isPending}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={create.isPending}>
          {create.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />}
          Criar usuário
        </Button>
      </div>
    </form>
  );
}
