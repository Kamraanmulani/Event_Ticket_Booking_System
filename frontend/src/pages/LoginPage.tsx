import { AuthPanel } from '../components/auth/AuthPanel';
import { SwitchAuthLink } from '../components/auth/SwitchAuthLink';
import { FormError } from '../components/ui/FormError';
import { FormField } from '../components/ui/FormField';
import { SubmitButton } from '../components/ui/SubmitButton';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../hooks/useForm';
import { validateLogin } from '../utils/validation';

export function LoginPage() {
  const { login } = useAuth();
  const { handleSubmit, fieldProps, serverError, isSubmitting } = useForm({
    initialValues: { email: '', password: '' },
    validate: validateLogin,
    onSubmit: ({ email, password }) => login(email, password),
  });

  return (
    <AuthPanel
      title="Log in"
      footer={
        <>
          New here? <SwitchAuthLink to="/register">Create an account</SwitchAuthLink>
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormError message={serverError} />
        <FormField label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          {...fieldProps('password')}
        />
        <SubmitButton label="Log in" busyLabel="Logging in…" isBusy={isSubmitting} />
      </form>
    </AuthPanel>
  );
}
