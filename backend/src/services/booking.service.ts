import { ConflictError } from '../errors/app-error';
import { BookingStore, StoredBooking } from '../repositories/booking.repository';
import { SeatInventory, eventNotFoundError } from '../repositories/event.repository';

export interface BookingRequest {
  userId: string;
  eventId: string;
  tickets: number;
}

export class BookingService {
  constructor(
    private readonly seats: SeatInventory,
    private readonly bookings: BookingStore,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async book({ userId, eventId, tickets }: BookingRequest): Promise<StoredBooking> {
    // One atomic step checks and takes the seats, so two requests cannot both get the last ones.
    const event = await this.seats.reserveSeats(eventId, tickets, this.now());
    if (!event) throw await this.whyNotReserved(eventId);

    return this.bookings.create({
      id: this.bookings.nextId(),
      userId,
      eventId,
      tickets,
      // Price as it was at the instant the seats were taken, rounded to whole cents.
      totalPrice: Math.round(event.price * 100 * tickets) / 100,
    });
  }

  /** Only reads to choose the error message; the decision was already made atomically. */
  private async whyNotReserved(eventId: string): Promise<Error> {
    const event = await this.seats.findById(eventId);
    if (!event) return eventNotFoundError();
    if (event.dateTime <= this.now()) {
      return new ConflictError('This event has already started', 'EVENT_ALREADY_STARTED');
    }
    return new ConflictError(`Only ${event.seatsAvailable} seats are left`, 'SEATS_EXCEEDED');
  }
}
