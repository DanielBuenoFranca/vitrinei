// @resumo: Tela de login (/login): formulário e-mail e senha com erro inline, tratamento de 429 e de e-mail não confirmado; sem ativar perfil no cliente (a criação pelo admin já grava o perfil ativo).
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { AuthLayout } from './components/AuthLayout';
import { FormField } from './components/FormField';
import { PasswordField } from './components/PasswordField';
import { useLogin } from './hooks';
import { LoginError } from './api';
import { EMAIL_PATTERN, LOGIN_ERROR_MESSAGES, type LoginErrorKind } from './lib/errors';

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [errorKind, setErrorKind] = useState<LoginErrorKind | null>(null);

  useEffect(() => {
    if (!authLoading && user) navigate('/', { replace: true });
  }, [authLoading, user, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorKind(null);

    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) errors.email = 'Informe seu e-mail.';
    else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Informe um e-mail válido.';
    if (!password) errors.password = 'Informe sua senha.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await login.mutateAsync({ email, password });
      navigate('/', { replace: true });
    } catch (err) {
      setErrorKind(err instanceof LoginError ? err.kind : 'invalid_credentials');
    }
  };

  return (
    <AuthLayout
      title="Entrar no Vitrinei"
      description="Use o e-mail e a senha da sua conta."
      footer={
        <>
          <p>
            <Link to="/esqueci-senha" className="font-medium text-primary underline-offset-4 hover:underline">
              Esqueci minha senha
            </Link>
          </p>
          <p>
            Ainda não tem conta?{' '}
            <Link to="/auth" className="font-medium text-primary underline-offset-4 hover:underline">
              Criar conta
            </Link>
          </p>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errorKind && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription>
              {LOGIN_ERROR_MESSAGES[errorKind]}
              {errorKind === 'email_not_confirmed' && (
                <>
                  {' '}
                  <Link to="/auth" className="font-medium underline underline-offset-4">
                    Confirme com o código de ativação
                  </Link>
                  .
                </>
              )}
            </AlertDescription>
          </Alert>
        )}
        <FormField
          label="E-mail"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />
        <PasswordField
          label="Senha"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
        />
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          {login.isPending ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>
    </AuthLayout>
  );
}
