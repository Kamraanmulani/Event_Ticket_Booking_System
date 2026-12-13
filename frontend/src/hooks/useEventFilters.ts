import { useSearchParams } from 'react-router';
import { type FilterName, readFilters } from '../utils/eventQuery';

/** The event filters, stored in the address so reload, back and sharing all work. */
export function useEventFilters() {
  const [params, setParams] = useSearchParams();

  function setFilter(name: FilterName, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    });
  }

  return { filters: readFilters(params), setFilter };
}
