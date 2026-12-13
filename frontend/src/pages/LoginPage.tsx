import { AuthPanel } from '../components/auth/AuthPanel';
import { FormField } from '../components/ui/FormField';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../hooks/useForm';
import { validateLogin } from '../utils/validation';

export function LoginPage() {
  const { login } = useAuth();
  const { handleSubmit, fieldProps } = useForm({
    initialValues: { email: '', password: '' },
    validate: validateLogin,
    onSubmit: ({ email, password }) => login(email, password),
  });

  return (
    <AuthPanel title="Log in" footer="Book concerts, conferences, sports and theatre.">
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormField label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          {...fieldProps('password')}
        />
        <button
          type="submit"
          className="w-full rounded-control bg-brand px-5 py-3 font-semibold text-surface hover:bg-brand-strong"
        >
          Log in
        </button>
      </form>
    </AuthPanel>
  );
}
