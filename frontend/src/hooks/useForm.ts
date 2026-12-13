import { type ChangeEvent, type FormEvent, useState } from 'react';
import { ApiError } from '../services/apiClient';
import type { FieldErrors } from '../utils/validation';

interface FormOptions<Values> {
  initialValues: Values;
  validate: (values: Values) => FieldErrors<Values>;
  onSubmit: (values: Values) => Promise<void>;
  /** Server error codes that are about one field, so the message goes there. */
  errorFields?: Record<string, keyof Values & string>;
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

    const form = event.currentTarget;
    const firstInvalid = Object.keys(values).find((name) => found[name]);
    if (firstInvalid) return focusField(form, firstInvalid);
    await send(form);
  }

  function focusField(form: HTMLFormElement, name: string) {
    form.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
  }

  function showFailure(form: HTMLFormElement, error: unknown) {
    const message = error instanceof Error ? error.message : 'Something went wrong';
    const field = error instanceof ApiError ? options.errorFields?.[error.code] : undefined;
    if (!field) return setServerError(message);

    setErrors({ [field]: message } as FieldErrors<Values>);
    focusField(form, field);
  }

  async function send(form: HTMLFormElement) {
    setServerError(null);
    setSubmitting(true);
    try {
      await options.onSubmit(values);
    } catch (error) {
      showFailure(form, error);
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
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setValues({ ...values, [name]: event.target.value });
        setErrors({ ...errors, [name]: undefined });
      },
    };
  }

  return { handleSubmit, fieldProps, serverError, isSubmitting };
}
