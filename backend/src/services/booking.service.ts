import { ConflictError } from '../errors/app-error';
import { BookingStore, NewBooking, StoredBooking } from '../repositories/booking.repository';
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

    return this.saveBooking({
      id: this.bookings.nextId(),
      userId,
      eventId,
      tickets,
      // Price as it was at the instant the seats were taken, rounded to whole cents.
      totalPrice: Math.round(event.price * 100 * tickets) / 100,
    });
  }

  private async saveBooking(booking: NewBooking): Promise<StoredBooking> {
    try {
      return await this.bookings.create(booking);
    } catch (error) {
      return this.recoverFailedSave(booking, error);
    }
  }

  // There are no transactions here, so the seats taken above are undone by hand.
  private async recoverFailedSave(booking: NewBooking, error: unknown): Promise<StoredBooking> {
    let saved: StoredBooking | null;
    try {
      saved = await this.bookings.findById(booking.id);
    } catch {
      // Unknown outcome: keep the seats taken, because overselling is the worse mistake.
      console.error('Seats left reserved, cannot tell if the booking was saved', booking);
      throw error;
    }
    // The write succeeded and only its reply was lost, so the booking stands.
    if (saved) return saved;

    try {
      await this.seats.releaseSeats(booking.eventId, booking.tickets);
    } catch (releaseError) {
      console.error('Could not give back seats for a failed booking', booking, releaseError);
    }
    throw error;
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
