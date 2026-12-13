import { type ChangeEvent, useId } from 'react';
import { CATEGORY_LABELS } from '../../utils/categories';

interface CategorySelectProps {
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  /** The choice that stands for no category. */
  emptyLabel: string;
  name?: string;
  error?: string;
}

export function CategorySelect({ value, onChange, emptyLabel, name, error }: CategorySelectProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        Category
      </label>
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="mt-1.5 w-full rounded-control border border-muted/50 bg-surface px-3.5 py-2.5 aria-invalid:border-danger"
      >
        <option value="">{emptyLabel}</option>
        {Object.entries(CATEGORY_LABELS).map(([category, label]) => (
          <option key={category} value={category}>
            {label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
