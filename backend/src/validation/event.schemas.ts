import { z } from 'zod';
import { EVENT_CATEGORIES } from '../models/event.model';

const requiredText = (label: string) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`);

export const createEventSchema = z.object({
  // Uppercased so "rck-001" and "RCK-001" count as the same code.
  code: requiredText('Code').toUpperCase(),
  name: requiredText('Name'),
  venue: requiredText('Venue'),
  category: z.enum(EVENT_CATEGORIES, {
    error: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`,
  }),
  // A time zone is required, otherwise the server's own zone would decide when the event starts.
  dateTime: z.iso
    .datetime({ offset: true, error: 'dateTime must be an ISO 8601 date with a time zone' })
    .transform((value) => new Date(value)),
  price: z
    .number({ error: 'Price must be a number' })
    .min(0, 'Price cannot be below 0')
    .multipleOf(0.01, 'Price can have at most 2 decimals'),
  seatsAvailable: z
    .number({ error: 'Seats must be a number' })
    .int('Seats must be a whole number')
    .min(0, 'Seats cannot be below 0'),
});

// Same rules as create, minus seats: those change only through add-seats and bookings.
export const updateEventSchema = createEventSchema.omit({ seatsAvailable: true });

const isoDateOnly = z.iso.date();

/** Accepts a date or a date-time. A date on its own covers that whole day (UTC). */
const dateBound = (name: string, timeOfDay: string) =>
  z
    .union([isoDateOnly, z.iso.datetime({ offset: true })], {
      error: `${name} must be a date (YYYY-MM-DD) or an ISO 8601 date-time`,
    })
    .transform(
      (value) => new Date(isoDateOnly.safeParse(value).success ? `${value}T${timeOfDay}Z` : value),
    );

const priceBound = (name: string) =>
  z
    .string()
    .regex(/^\d+(\.\d+)?$/, `${name} must be a number of 0 or more`)
    .transform(Number);

// A search form sends empty strings for untouched fields; they mean "no filter".
const dropEmpty = (query: object) =>
  Object.fromEntries(Object.entries(query).filter(([, value]) => value !== ''));

export const searchEventsSchema = z.preprocess(
  (query) => dropEmpty(query as object),
  z
    // Strict, so a misspelt filter is reported instead of silently returning everything.
    .strictObject({
      q: z.string(),
      venue: z.string(),
      category: createEventSchema.shape.category,
      from: dateBound('from', '00:00:00.000'),
      to: dateBound('to', '23:59:59.999'),
      minPrice: priceBound('minPrice'),
      maxPrice: priceBound('maxPrice'),
    })
    .partial()
    .refine(({ from, to }) => !from || !to || from <= to, 'from cannot be after to')
    .refine(
      ({ minPrice, maxPrice }) =>
        minPrice === undefined || maxPrice === undefined || minPrice <= maxPrice,
      'minPrice cannot be above maxPrice',
    ),
);

export type SearchEventsQuery = z.infer<typeof searchEventsSchema>;

export const addSeatsSchema = z.object({
  seats: z
    .number({ error: 'Seats must be a number' })
    .int('Seats must be a whole number')
    .min(1, 'Seats must be at least 1'),
});
