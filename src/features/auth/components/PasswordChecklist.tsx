// @resumo: PasswordChecklist: lista dos requisitos da política de senha (8+, maiúscula, minúscula, número, especial) com estado cumprido/pendente lido por leitor de tela.
import { Check, Circle } from 'lucide-react';
import { PASSWORD_RULES, checkPassword } from '../lib/password';
import { cn } from '@/lib/utils';

interface PasswordChecklistProps {
  password: string;
  id?: string;
  className?: string;
}

export function PasswordChecklist({ password, id, className }: PasswordChecklistProps) {
  const checks = checkPassword(password);

  return (
    <ul id={id} aria-label="Requisitos da senha" className={cn('space-y-1 rounded-lg border bg-muted/50 p-3', className)}>
      {PASSWORD_RULES.map((rule) => {
        const ok = checks[rule.key];
        return (
          <li key={rule.key} className={cn('flex items-center gap-2 text-xs', ok ? 'font-medium text-success' : 'text-muted-foreground')}>
            {ok ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            <span>{rule.label}</span>
            <span className="sr-only">{ok ? '(atendido)' : '(pendente)'}</span>
          </li>
        );
      })}
    </ul>
  );
}
