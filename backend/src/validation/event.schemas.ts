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
