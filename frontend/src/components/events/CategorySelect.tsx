import { useId } from 'react';
import { CATEGORY_LABELS } from '../../utils/categories';

interface CategorySelectProps {
  value: string;
  onChange: (value: string) => void;
}

export function CategorySelect({ value, onChange }: CategorySelectProps) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        Category
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full rounded-control border border-muted/50 bg-surface px-3.5 py-2.5"
      >
        <option value="">All categories</option>
        {Object.entries(CATEGORY_LABELS).map(([category, label]) => (
          <option key={category} value={category}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
