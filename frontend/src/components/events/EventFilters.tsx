import type { EventFilters as Filters, FilterName } from '../../utils/eventQuery';
import { FormField } from '../ui/FormField';
import { CategorySelect } from './CategorySelect';
import { DebouncedField } from './DebouncedField';

interface EventFiltersProps {
  filters: Filters;
  onChange: (name: FilterName, value: string) => void;
  onClear: () => void;
}

export function EventFilters({ filters, onChange, onClear }: EventFiltersProps) {
  /** Binds a field to the filter of the same name. */
  const text = (name: FilterName) => ({
    value: filters[name],
    onCommit: (value: string) => onChange(name, value),
  });
  const date = (name: FilterName) => ({
    type: 'date',
    value: filters[name],
    onChange: (event: { target: { value: string } }) => onChange(name, event.target.value),
  });

  return (
    <form role="search" onSubmit={(event) => event.preventDefault()} className="mb-8 space-y-4">
      <DebouncedField
        label="Search by name"
        type="search"
        placeholder="Jazz, summit, derby…"
        {...text('q')}
      />
      <div className="grid gap-4 rounded-ticket bg-surface p-5 shadow-lift sm:grid-cols-2 lg:grid-cols-4">
        <DebouncedField label="Venue" {...text('venue')} />
        <CategorySelect
          value={filters.category}
          onChange={(value) => onChange('category', value)}
        />
        <FormField label="From date" {...date('from')} />
        <FormField label="To date" {...date('to')} />
        <DebouncedField label="Min price" inputMode="decimal" {...text('minPrice')} />
        <DebouncedField label="Max price" inputMode="decimal" {...text('maxPrice')} />
      </div>
      {Object.values(filters).some(Boolean) && (
        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer font-semibold text-brand underline underline-offset-4"
        >
          Clear filters
        </button>
      )}
    </form>
  );
}
