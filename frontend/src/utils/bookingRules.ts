import type { MyBooking } from '../types/booking';
import type { TicketEvent } from '../types/event';

/** Why the event cannot be booked, in words for the user, or null when it can. */
export function bookingBlocker(event: TicketEvent, now = new Date()): string | null {
  if (new Date(event.dateTime) <= now) return 'This event has already started';
  if (event.seatsAvailable === 0) return 'No seats left';
  return null;
}

/** A whole number of tickets between 1 and the seats left. */
export function clampTickets(requested: number, seats: number): number {
  return Math.max(1, Math.min(Math.trunc(requested), seats));
}

/** Added up in paise, so that 0.1 x 3 is 0.3 and not 0.30000000000000004. */
export function totalPrice(price: number, tickets: number): number {
  return (Math.round(price * 100) * tickets) / 100;
}

/** Only a confirmed booking of an event that has not started yet. */
export function canCancel(
  { status, event }: Pick<MyBooking, 'status' | 'event'>,
  now = new Date(),
): boolean {
  return status === 'confirmed' && event !== null && new Date(event.dateTime) > now;
}
