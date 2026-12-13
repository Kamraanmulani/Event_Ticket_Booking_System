import { AuthPanel } from '../components/auth/AuthPanel';
import { SwitchAuthLink } from '../components/auth/SwitchAuthLink';
import { FormError } from '../components/ui/FormError';
import { FormField } from '../components/ui/FormField';
import { SubmitButton } from '../components/ui/SubmitButton';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../hooks/useForm';
import { validateRegister } from '../utils/validation';

export function RegisterPage() {
  const { register } = useAuth();
  const { handleSubmit, fieldProps, serverError, isSubmitting } = useForm({
    initialValues: { name: '', email: '', password: '' },
    validate: validateRegister,
    onSubmit: ({ name, email, password }) => register(name, email, password),
  });

  return (
    <AuthPanel
      title="Create your account"
      footer={
        <>
          Already registered? <SwitchAuthLink to="/login">Log in instead</SwitchAuthLink>
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <FormError message={serverError} />
        <FormField label="Name" autoComplete="name" {...fieldProps('name')} />
        <FormField label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
        <FormField
          label="Password"
          type="password"
          autoComplete="new-password"
          {...fieldProps('password')}
        />
        <SubmitButton label="Create account" busyLabel="Creating account…" isBusy={isSubmitting} />
      </form>
    </AuthPanel>
  );
}
