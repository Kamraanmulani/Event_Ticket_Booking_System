import type { TicketEvent } from './event';

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
}

/** A booking as "my bookings" returns it. The event is null if it was since deleted. */
export interface MyBooking extends Booking {
  event: TicketEvent | null;
}
