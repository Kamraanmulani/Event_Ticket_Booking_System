import { ConflictError, ForbiddenError, NotFoundError } from '../errors/app-error';
import {
  BookingLedger,
  BookingStore,
  NewBooking,
  StoredBooking,
} from '../repositories/booking.repository';
import { SeatInventory, StoredEvent, eventNotFoundError } from '../repositories/event.repository';

export interface BookingRequest {
  userId: string;
  eventId: string;
  tickets: number;
}

// Rounded in cents, because 19.99 * 3 is 59.97000000000001 in floating point.
const totalPriceOf = (price: number, tickets: number) => Math.round(price * 100 * tickets) / 100;

/** event is null when it was deleted after the booking was cancelled. */
export type BookingWithEvent = StoredBooking & { event: StoredEvent | null };

const alreadyStartedError = () =>
  new ConflictError('This event has already started', 'EVENT_ALREADY_STARTED');

const alreadyCancelledError = () =>
  new ConflictError('This booking is already cancelled', 'ALREADY_CANCELLED');

export class BookingService {
  constructor(
    private readonly seats: SeatInventory,
    private readonly bookings: BookingStore & BookingLedger,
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
      // event is as it was at the instant the seats were taken, so this is that price.
      totalPrice: totalPriceOf(event.price, tickets),
    });
  }

  async listForUser(userId: string): Promise<BookingWithEvent[]> {
    const bookings = await this.bookings.findByUser(userId);
    // One query for all the events, rather than one per booking.
    const events = await this.seats.findByIds(bookings.map((booking) => booking.eventId));
    const byId = new Map(events.map((event) => [event.id, event]));

    return bookings.map((booking) => ({ ...booking, event: byId.get(booking.eventId) ?? null }));
  }

  async cancel(bookingId: string, userId: string): Promise<StoredBooking> {
    await this.assertCanCancel(bookingId, userId);

    // Cancel first: only the request that wins this step may give the seats back.
    const cancelled = await this.bookings.markCancelled(bookingId, this.now());
    if (!cancelled) throw alreadyCancelledError();

    try {
      await this.seats.releaseSeats(cancelled.eventId, cancelled.tickets);
    } catch (error) {
      // The cancellation stands. Seats left held undersell, which is safe to correct later.
      console.error('Could not give back seats for a cancelled booking', cancelled, error);
    }
    return cancelled;
  }

  private async assertCanCancel(bookingId: string, userId: string): Promise<void> {
    const booking = await this.bookings.findById(bookingId);
    if (!booking) throw new NotFoundError('Booking not found', 'BOOKING_NOT_FOUND');
    if (booking.userId !== userId) {
      throw new ForbiddenError('You can only cancel your own bookings');
    }
    if (booking.status === 'cancelled') throw alreadyCancelledError();

    const event = await this.seats.findById(booking.eventId);
    if (!event || event.dateTime <= this.now()) throw alreadyStartedError();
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
    if (event.dateTime <= this.now()) return alreadyStartedError();
    return new ConflictError(`Only ${event.seatsAvailable} seats are left`, 'SEATS_EXCEEDED');
  }
}
