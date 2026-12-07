// @resumo: Tela esqueci-senha (/esqueci-senha): pede o e-mail e envia o link de recuperação; mostra a mesma mensagem para qualquer e-mail (não revela se existe), exceto limite de tentativas (429).
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AuthLayout } from './components/AuthLayout';
import { FormField } from './components/FormField';
import { useRequestPasswordReset } from './hooks';
import { EMAIL_PATTERN } from './lib/errors';

export default function ForgotPasswordPage() {
  const request = useRequestPasswordReset();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRateLimited(false);
    if (!EMAIL_PATTERN.test(email.trim())) {
      setEmailError(email.trim() ? 'Informe um e-mail válido.' : 'Informe seu e-mail.');
      return;
    }
    setEmailError(null);
    try {
      const { status } = await request.mutateAsync(email);
      if (status === 429) {
        setRateLimited(true);
        return;
      }
    } catch {
      // Falha de rede ou outro erro: a mensagem continua a mesma, para não revelar se o e-mail existe.
    }
    setSent(true);
  };

  return (
    <AuthLayout
      title="Recuperar senha"
      description="Informe o e-mail da conta para receber o link de redefinição."
      footer={
        <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Voltar para o login
        </Link>
      }
    >
      {sent ? (
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <AlertDescription>
            Se o e-mail estiver cadastrado, você receberá em instantes um link para criar uma nova senha. Confira também a caixa de spam.
          </AlertDescription>
        </Alert>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {rateLimited && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <AlertDescription>Muitas solicitações. Aguarde alguns minutos e tente de novo.</AlertDescription>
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
            error={emailError}
          />
          <Button type="submit" className="w-full" disabled={request.isPending}>
            {request.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            {request.isPending ? 'Enviando...' : 'Enviar link'}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
