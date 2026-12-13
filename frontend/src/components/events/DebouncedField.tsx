import type { InputHTMLAttributes } from 'react';
import { useDebouncedInput } from '../../hooks/useDebouncedInput';
import { FormField } from '../ui/FormField';

interface DebouncedFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  value: string;
  onCommit: (value: string) => void;
}

export function DebouncedField({ value, onCommit, ...input }: DebouncedFieldProps) {
  const [draft, setDraft] = useDebouncedInput(value, onCommit);

  return <FormField {...input} value={draft} onChange={(event) => setDraft(event.target.value)} />;
}
