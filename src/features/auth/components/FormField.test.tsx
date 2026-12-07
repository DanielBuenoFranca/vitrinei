import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FormField } from './FormField';
import { PasswordField } from './PasswordField';
import { PasswordChecklist } from './PasswordChecklist';

describe('FormField', () => {
  it('liga o rótulo ao input por htmlFor', () => {
    render(<FormField label="E-mail" name="email" />);
    const input = screen.getByLabelText('E-mail');
    expect(input).toBeInstanceOf(HTMLInputElement);
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('marca o campo inválido e liga a mensagem de erro com role=alert', () => {
    render(<FormField label="E-mail" error="Informe seu e-mail." />);
    const input = screen.getByLabelText('E-mail');
    const alert = screen.getByRole('alert');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(alert).toHaveTextContent('Informe seu e-mail.');
    expect(input.getAttribute('aria-describedby')).toContain(alert.id);
  });

  it('liga a ajuda por aria-describedby, junto com o erro quando houver', () => {
    render(<FormField label="Senha" hint="Use 8 caracteres" error="Muito curta" />);
    const input = screen.getByLabelText('Senha');
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids).toHaveLength(2);
    expect(document.getElementById(ids[0])).toHaveTextContent('Use 8 caracteres');
    expect(document.getElementById(ids[1])).toHaveTextContent('Muito curta');
  });

  it('esconde o asterisco de obrigatório dos leitores de tela e marca aria-required', () => {
    render(<FormField label="Nome" required />);
    expect(screen.getByLabelText(/Nome/)).toHaveAttribute('aria-required', 'true');
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('aceita render-prop para outros controles, com os atributos de acessibilidade', () => {
    render(
      <FormField label="Perfil" error="Escolha um perfil">
        {(a11y) => (
          <select {...a11y}>
            <option>client</option>
          </select>
        )}
      </FormField>,
    );
    expect(screen.getByLabelText('Perfil')).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('PasswordField', () => {
  it('começa oculto e alterna entre mostrar e ocultar', () => {
    render(<PasswordField label="Senha" />);
    const input = screen.getByLabelText('Senha');
    expect(input).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Ocultar senha' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar senha' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('o botão não envia o formulário', () => {
    render(<PasswordField label="Senha" />);
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toHaveAttribute('type', 'button');
  });

  it('repassa o erro com role=alert', () => {
    render(<PasswordField label="Senha" error="Informe sua senha." />);
    expect(screen.getByLabelText('Senha')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Informe sua senha.');
  });
});

describe('PasswordChecklist', () => {
  it('lista as cinco regras como pendentes para senha vazia', () => {
    render(<PasswordChecklist password="" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getAllByText('(pendente)')).toHaveLength(5);
  });

  it('marca como atendidas as regras cumpridas', () => {
    render(<PasswordChecklist password="Abcdef1!" />);
    expect(screen.getAllByText('(atendido)')).toHaveLength(5);
  });

  it('marca só o que foi cumprido', () => {
    render(<PasswordChecklist password="abc" />);
    expect(screen.getAllByText('(atendido)')).toHaveLength(1);
    expect(screen.getAllByText('(pendente)')).toHaveLength(4);
  });
});
