// @resumo: FormField acessível (rótulo com htmlFor, aria-invalid, aria-describedby, erro com role=alert, ajuda e marca de obrigatório) para os formulários de auth; aceita input padrão ou render-prop para outros controles.
import * as React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FieldA11yProps {
  id: string;
  'aria-invalid': boolean | undefined;
  'aria-describedby': string | undefined;
  'aria-required': boolean | undefined;
}

export interface FormFieldProps extends Omit<React.ComponentProps<'input'>, 'children'> {
  label: string;
  error?: string | null;
  hint?: string;
  /** Conteúdo ao lado do input (ex.: botão de mostrar senha), dentro do campo. */
  endAdornment?: React.ReactNode;
  /** Troca o <Input> por outro controle, recebendo os atributos de acessibilidade. */
  children?: (a11y: FieldA11yProps) => React.ReactNode;
}

export const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(function FormField(
  { label, error, hint, endAdornment, children, id, className, required, ...inputProps },
  ref,
) {
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const a11y: FieldA11yProps = {
    id: fieldId,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    'aria-required': required ? true : undefined,
  };

  return (
    <div className="space-y-1.5">
      <Label htmlFor={fieldId}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        )}
      </Label>
      {children ? (
        children(a11y)
      ) : (
        <div className="relative">
          <Input
            ref={ref}
            required={required}
            className={cn(error && 'border-destructive focus-visible:ring-destructive', endAdornment && 'pr-11', className)}
            {...a11y}
            {...inputProps}
          />
          {endAdornment && <div className="absolute inset-y-0 right-0 flex items-center pr-0.5">{endAdornment}</div>}
        </div>
      )}
      {hint && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
});
