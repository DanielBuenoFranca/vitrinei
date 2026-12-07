// @resumo: API pública da feature auth: páginas LoginPage, ForgotPasswordPage e ResetPasswordPage, CreateUserForm do admin, componentes de formulário e a política de senha (isPasswordStrong, passwordProblems, generateTemporaryPassword).
export { default as LoginPage } from './LoginPage';
export { default as ForgotPasswordPage } from './ForgotPasswordPage';
export { default as ResetPasswordPage } from './ResetPasswordPage';
export { CreateUserForm } from './components/CreateUserForm';
export { FormField } from './components/FormField';
export { PasswordField } from './components/PasswordField';
export { PasswordChecklist } from './components/PasswordChecklist';
export {
  PASSWORD_MIN_LENGTH,
  checkPassword,
  generateTemporaryPassword,
  isPasswordStrong,
  passwordErrorMessage,
  passwordProblems,
} from './lib/password';
export { CREATABLE_ROLES, ROLE_LABELS, isCreatableRole, type CreatableRole } from './lib/roles';
