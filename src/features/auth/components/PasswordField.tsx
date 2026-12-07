// @resumo: PasswordField: FormField de senha com botão mostrar/ocultar acessível (aria-label e aria-pressed, alvo 40px); reaproveita rótulo, erro e ajuda do FormField.
import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { FormField, type FormFieldProps } from './FormField';

export type PasswordFieldProps = Omit<FormFieldProps, 'type' | 'endAdornment' | 'children'>;

export const PasswordField = React.forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(props, ref) {
  const [visible, setVisible] = React.useState(false);

  return (
    <FormField
      ref={ref}
      autoComplete="current-password"
      {...props}
      type={visible ? 'text' : 'password'}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={visible}
          className="flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      }
    />
  );
});
