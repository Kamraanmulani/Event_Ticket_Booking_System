import { CATEGORY_LABELS } from './categories';

/** Filters exactly as they appear in the address bar and in the form fields. */
export const emptyFilters = {
  q: '',
  venue: '',
  category: '',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
};

export type EventFilters = typeof emptyFilters;
export type FilterName = keyof EventFilters;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const PRICE_PATTERN = /^\d+(\.\d+)?$/;

export function readFilters(params: URLSearchParams): EventFilters {
  const filters = { ...emptyFilters };
  for (const name of Object.keys(filters) as FilterName[]) {
    filters[name] = params.get(name) ?? '';
  }
  if (!Object.hasOwn(CATEGORY_LABELS, filters.category)) filters.category = '';
  return filters;
}

/** The instant a local calendar day starts or ends, so "31 Jan" means the user's 31 Jan. */
function dayBound(date: string, edge: 'start' | 'end'): string {
  const match = DATE_PATTERN.exec(date);
  if (!match) return '';

  const [year, month, day] = match.slice(1).map(Number) as [number, number, number];
  const time = edge === 'start' ? [0, 0, 0, 0] : [23, 59, 59, 999];
  return new Date(
    year,
    month - 1,
    day,
    ...(time as [number, number, number, number]),
  ).toISOString();
}

const price = (value: string) => (PRICE_PATTERN.test(value.trim()) ? value.trim() : '');

/** The query string for the search endpoint; empty when there is nothing to search for. */
export function toSearchQuery(filters: EventFilters): string {
  const values: EventFilters = {
    q: filters.q.trim(),
    venue: filters.venue.trim(),
    category: filters.category,
    from: dayBound(filters.from, 'start'),
    to: dayBound(filters.to, 'end'),
    minPrice: price(filters.minPrice),
    maxPrice: price(filters.maxPrice),
  };
  const set = Object.entries(values).filter(([, value]) => value);
  return new URLSearchParams(set).toString();
}

export function filterProblem({ from, to, minPrice, maxPrice }: EventFilters): string | null {
  if ([minPrice, maxPrice].some((value) => value.trim() && !price(value))) {
    return 'Prices must be numbers, 0 or more';
  }
  if (price(minPrice) && price(maxPrice) && Number(minPrice) > Number(maxPrice)) {
    return 'The minimum price is above the maximum price';
  }
  if (from && to && from > to) return 'The start date is after the end date';
  return null;
}

export const countFilters = (filters: EventFilters) =>
  Object.entries(filters).filter(([name, value]) => name !== 'q' && value).length;
