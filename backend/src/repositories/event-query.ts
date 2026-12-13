import { FilterQuery } from 'mongoose';
import type { EventFilter } from './event.repository';

// User text is escaped so it is matched literally and cannot inject a pattern.
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const contains = (text: string) => ({ $regex: escapeRegex(text), $options: 'i' });

/** An inclusive range, leaving out whichever end was not given. */
const range = <T>(min?: T, max?: T) => ({
  ...(min !== undefined && { $gte: min }),
  ...(max !== undefined && { $lte: max }),
});

export function buildEventQuery(filter: EventFilter): FilterQuery<unknown> {
  const { startsAfter, q, venue, category, from, to, minPrice, maxPrice } = filter;
  const hasPriceBound = minPrice !== undefined || maxPrice !== undefined;

  return {
    // startsAfter is always applied, so no search can reach past events.
    dateTime: { $gt: startsAfter, ...range(from, to) },
    ...(q && { name: contains(q) }),
    ...(venue && { venue: contains(venue) }),
    ...(category && { category }),
    ...(hasPriceBound && { price: range(minPrice, maxPrice) }),
  };
}
