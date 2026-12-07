// @resumo: Nova senha (/reset-password): link de recuperação (hash type=recovery) ou troca forçada (must_reset_password), com checklist da política, tratamento de senha fraca/vazada e cancelar com signOut.
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AlertCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { AuthLayout } from './components/AuthLayout';
import { PasswordChecklist } from './components/PasswordChecklist';
import { PasswordField } from './components/PasswordField';
import { signOutSession } from './api';
import { useUpdatePassword } from './hooks';
import { passwordUpdateErrorMessage } from './lib/errors';
import { isPasswordStrong } from './lib/password';
import { clearRecoveryPending, isRecoveryPending } from './lib/recovery';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, mustResetPassword, clearMustResetPassword } = useAuth();
  const update = useUpdatePassword();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // O Supabase apaga o hash da URL ao ler o token (antes desta rota lazy montar): o main.tsx guardou a flag.
  const [isRecoveryLink] = useState(() => isRecoveryPending() || window.location.hash.includes('type=recovery'));
  const isForcedReset = !!user && mustResetPassword;

  if (authLoading || done) {
    return (
      <AuthLayout title="Nova senha">
        <div role="status" className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {done ? 'Senha atualizada. Entrando...' : 'Verificando o link...'}
        </div>
      </AuthLayout>
    );
  }

  if (!isRecoveryLink && !isForcedReset) {
    return (
      <AuthLayout
        title="Link inválido ou expirado"
        footer={
          <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Voltar para o login
          </Link>
        }
      >
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          <AlertDescription>
            Este link de recuperação não vale mais.{' '}
            <Link to="/esqueci-senha" className="font-medium underline underline-offset-4">
              Peça um novo link
            </Link>
            .
          </AlertDescription>
        </Alert>
      </AuthLayout>
    );
  }

  const mismatch = confirmPassword.length > 0 && password !== confirmPassword;
  const confirmError = mismatch
    ? 'As senhas não coincidem.'
    : submitted && !confirmPassword
      ? 'Repita a nova senha.'
      : null;
  const passwordError = submitted && !isPasswordStrong(password) ? 'A senha não atende a todos os requisitos.' : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (!isPasswordStrong(password) || !confirmPassword || password !== confirmPassword) return;

    try {
      await update.mutateAsync(password);
      clearRecoveryPending();
      setDone(true);
      await clearMustResetPassword();
      toast.success('Senha atualizada com sucesso!');
      navigate('/', { replace: true });
    } catch (err) {
      setDone(false);
      setServerError(passwordUpdateErrorMessage(err as { message?: string; code?: string; status?: number }));
    }
  };

  const handleCancel = async () => {
    clearRecoveryPending();
    await signOutSession();
    navigate('/login', { replace: true });
  };

  return (
    <AuthLayout
      title="Nova senha"
      description={
        isForcedReset
          ? 'Sua conta foi criada ou redefinida pelo administrador. Crie uma senha só sua para continuar.'
          : 'Crie uma nova senha para a sua conta.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}
        <PasswordField
          label="Nova senha"
          name="new-password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={passwordError}
        />
        <PasswordChecklist password={password} />
        <PasswordField
          label="Confirmar nova senha"
          name="confirm-password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={confirmError}
        />
        <Button type="submit" className="w-full" disabled={update.isPending || !user}>
          {update.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          {update.isPending ? 'Atualizando...' : 'Atualizar senha'}
        </Button>
        <Button type="button" variant="ghost" className="w-full" onClick={handleCancel}>
          Cancelar e voltar
        </Button>
      </form>
    </AuthLayout>
  );
}
