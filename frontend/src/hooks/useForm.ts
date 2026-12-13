import { type ChangeEvent, type FormEvent, useState } from 'react';
import type { FieldErrors } from '../utils/validation';

interface FormOptions<Values> {
  initialValues: Values;
  validate: (values: Values) => FieldErrors<Values>;
  onSubmit: (values: Values) => Promise<void>;
}

export function useForm<Values extends Record<string, string>>(options: FormOptions<Values>) {
  const [values, setValues] = useState(options.initialValues);
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = options.validate(values);
    setErrors(found);

    const firstInvalid = Object.keys(values).find((name) => found[name]);
    if (firstInvalid) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    await send();
  }

  async function send() {
    setServerError(null);
    setSubmitting(true);
    try {
      await options.onSubmit(values);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  /** Spread onto a FormField to bind it to the value of the same name. */
  function fieldProps(name: keyof Values & string) {
    return {
      name,
      value: values[name],
      error: errors[name],
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        setValues({ ...values, [name]: event.target.value });
        setErrors({ ...errors, [name]: undefined });
      },
    };
  }

  return { handleSubmit, fieldProps, serverError, isSubmitting };
}
