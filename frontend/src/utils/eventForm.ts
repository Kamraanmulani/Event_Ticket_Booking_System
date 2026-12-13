import type { Category, EventDetails, TicketEvent } from '../types/event';
import { type FieldErrors, onlyErrors } from './validation';

export const emptyEventForm = {
  code: '',
  name: '',
  venue: '',
  category: '',
  dateTime: '',
  price: '',
  seatsAvailable: '',
};

export type EventFormValues = typeof emptyEventForm;

const PRICE_PATTERN = /^\d+(\.\d+)?$/;
const WHOLE_PATTERN = /^\d+$/;

const required = (value: string, message: string) => (value.trim() ? undefined : message);

function dateTimeError(value: string, now: Date): string | undefined {
  if (!value) return 'Enter the date and time';
  if (new Date(value) <= now) return 'The date and time must be in the future';
}

function priceError(value: string): string | undefined {
  const price = value.trim();
  if (!PRICE_PATTERN.test(price)) return 'Enter a price, 0 or more';
  if ((price.split('.')[1]?.length ?? 0) > 2) return 'A price can have at most 2 decimals';
}

/** The fields that both adding and editing have. */
export function validateEventDetails(
  values: EventFormValues,
  now = new Date(),
): FieldErrors<EventFormValues> {
  return onlyErrors<EventFormValues>({
    code: required(values.code, 'Enter an event code'),
    name: required(values.name, 'Enter a name'),
    venue: required(values.venue, 'Enter a venue'),
    category: required(values.category, 'Choose a category'),
    dateTime: dateTimeError(values.dateTime, now),
    price: priceError(values.price),
  });
}

export function validateNewEvent(
  values: EventFormValues,
  now = new Date(),
): FieldErrors<EventFormValues> {
  const hasSeats = WHOLE_PATTERN.test(values.seatsAvailable.trim());
  return {
    ...validateEventDetails(values, now),
    ...(hasSeats ? {} : { seatsAvailable: 'Enter the number of seats, 0 or more' }),
  };
}

export function validateSeatsToAdd({ seats }: { seats: string }): FieldErrors<{ seats: string }> {
  const isValid = WHOLE_PATTERN.test(seats.trim()) && Number(seats) >= 1;
  return isValid ? {} : { seats: 'Enter a whole number, 1 or more' };
}

export const toEventDetails = (values: EventFormValues): EventDetails => ({
  code: values.code.trim(),
  name: values.name.trim(),
  venue: values.venue.trim(),
  category: values.category as Category,
  // A datetime-local value has no zone, so it is read as the user's own.
  dateTime: new Date(values.dateTime).toISOString(),
  price: Number(values.price),
});

const pad = (part: number) => String(part).padStart(2, '0');

/** The "YYYY-MM-DDTHH:mm" that a datetime-local input wants, in local time. */
function toDateTimeInput(iso: string): string {
  const date = new Date(iso);
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const toFormValues = (event: TicketEvent): EventFormValues => ({
  code: event.code,
  name: event.name,
  venue: event.venue,
  category: event.category,
  dateTime: toDateTimeInput(event.dateTime),
  price: String(event.price),
  seatsAvailable: String(event.seatsAvailable),
});
