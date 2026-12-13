import { useId, useState } from 'react';
import {
  countFilters,
  type EventFilters as Filters,
  type FilterName,
} from '../../utils/eventQuery';
import { FormField } from '../ui/FormField';
import { CategorySelect } from './CategorySelect';
import { DebouncedField } from './DebouncedField';

interface EventFiltersProps {
  filters: Filters;
  onChange: (name: FilterName, value: string) => void;
  onClear: () => void;
  /** Set after clearing, which removes the button that had focus. */
  focusSearch?: boolean;
}

export function EventFilters({ filters, onChange, onClear, focusSearch }: EventFiltersProps) {
  const [isOpen, setOpen] = useState(false);
  const panelId = useId();
  const count = countFilters(filters);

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
      <div className="flex items-end gap-3">
        <div className="grow">
          <DebouncedField
            label="Search by name"
            type="search"
            autoFocus={focusSearch}
            placeholder="Jazz, summit, derby…"
            {...text('q')}
          />
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setOpen(!isOpen)}
          className="cursor-pointer rounded-control border border-brand px-4 py-2.5 font-semibold text-brand md:hidden"
        >
          {count ? `Filters (${count})` : 'Filters'}
        </button>
      </div>
      <div
        id={panelId}
        className={`grid gap-4 rounded-ticket bg-surface p-5 shadow-lift sm:grid-cols-2 lg:grid-cols-3 ${isOpen ? '' : 'max-md:hidden'}`}
      >
        <DebouncedField label="Venue" {...text('venue')} />
        <CategorySelect
          emptyLabel="All categories"
          value={filters.category}
          onChange={(event) => onChange('category', event.target.value)}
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
