import { describe, expect, it } from 'vitest';
import {
  countFilters,
  emptyFilters,
  filterProblem,
  readFilters,
  toSearchQuery,
} from './eventQuery';

const query = (filters: Partial<typeof emptyFilters>) =>
  new URLSearchParams(toSearchQuery({ ...emptyFilters, ...filters }));

describe('readFilters', () => {
  it('reads every filter from the address', () => {
    const params = new URLSearchParams(
      'q=jazz&venue=hall&category=concert&from=2027-01-01&to=2027-01-31&minPrice=10&maxPrice=50',
    );

    expect(readFilters(params)).toEqual({
      q: 'jazz',
      venue: 'hall',
      category: 'concert',
      from: '2027-01-01',
      to: '2027-01-31',
      minPrice: '10',
      maxPrice: '50',
    });
  });

  it('ignores unknown parameters and categories', () => {
    expect(readFilters(new URLSearchParams('category=opera&page=2'))).toEqual(emptyFilters);
  });
});

describe('toSearchQuery', () => {
  it('is empty when nothing is filtered', () => {
    expect(toSearchQuery(emptyFilters)).toBe('');
  });

  it('sends only the filters that are set, trimmed and encoded', () => {
    expect(toSearchQuery({ ...emptyFilters, q: '  rock & roll ', venue: '   ' })).toBe(
      'q=rock+%26+roll',
    );
  });

  it("covers the user's whole local day at both ends of a date range", () => {
    const params = query({ from: '2027-01-31', to: '2027-02-01' });

    expect(params.get('from')).toBe(new Date(2027, 0, 31, 0, 0, 0, 0).toISOString());
    expect(params.get('to')).toBe(new Date(2027, 1, 1, 23, 59, 59, 999).toISOString());
  });

  it('leaves out values the server would reject', () => {
    expect(
      toSearchQuery({ ...emptyFilters, from: 'tomorrow', minPrice: '-5', maxPrice: 'abc' }),
    ).toBe('');
  });
});

describe('filterProblem', () => {
  it.each([
    [{ minPrice: 'abc' }, 'Prices must be numbers, 0 or more'],
    [{ minPrice: '50', maxPrice: '10' }, 'The minimum price is above the maximum price'],
    [{ from: '2027-02-01', to: '2027-01-01' }, 'The start date is after the end date'],
  ])('explains %o', (filters, message) => {
    expect(filterProblem({ ...emptyFilters, ...filters })).toBe(message);
  });

  it('accepts a sensible range', () => {
    expect(filterProblem({ ...emptyFilters, minPrice: '10', maxPrice: '10.5' })).toBeNull();
  });
});

describe('countFilters', () => {
  it('counts the filters that are set, apart from the name search', () => {
    expect(countFilters({ ...emptyFilters, q: 'jazz', venue: 'hall', maxPrice: '5' })).toBe(2);
  });
});
