export type FieldErrors<Values> = Partial<Record<keyof Values, string>>;

export interface LoginValues extends Record<string, string> {
  email: string;
  password: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function emailError(email: string): string | undefined {
  if (!email.trim()) return 'Enter your email address';
  if (!EMAIL_PATTERN.test(email.trim()))
    return 'Enter a valid email address, like name@example.com';
}

function passwordError(password: string): string | undefined {
  if (!password) return 'Enter your password';
  if (password.length < MIN_PASSWORD_LENGTH) return 'Password must be at least 8 characters';
}

/** Leaves out the fields that passed, so an empty object means the form is valid. */
function onlyErrors<Values>(errors: FieldErrors<Values>): FieldErrors<Values> {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message),
  ) as FieldErrors<Values>;
}

export const validateLogin = ({ email, password }: LoginValues) =>
  onlyErrors<LoginValues>({ email: emailError(email), password: passwordError(password) });
