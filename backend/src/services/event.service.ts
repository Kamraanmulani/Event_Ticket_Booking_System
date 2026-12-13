import { ConflictError, ValidationError } from '../errors/app-error';
import { BookingRepository } from '../repositories/booking.repository';
import {
  EventDetails,
  EventRepository,
  EventSearch,
  NewEvent,
  StoredEvent,
  eventCodeTakenError,
  eventNotFoundError,
} from '../repositories/event.repository';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    // Injected so tests can decide what "now" is.
    private readonly now: () => Date = () => new Date(),
  ) {}

  async listUpcoming(): Promise<StoredEvent[]> {
    return this.events.find({ startsAfter: this.now() });
  }

  /** Past events are excluded whatever the criteria say. */
  async search(criteria: EventSearch): Promise<StoredEvent[]> {
    return this.events.find({ ...criteria, startsAfter: this.now() });
  }

  async create(event: NewEvent): Promise<StoredEvent> {
    this.assertInFuture(event.dateTime);
    if (await this.events.findByCode(event.code)) throw eventCodeTakenError(event.code);

    return this.events.create(event);
  }

  async update(id: string, details: EventDetails): Promise<StoredEvent> {
    this.assertInFuture(details.dateTime);
    await this.assertExists(id);

    const owner = await this.events.findByCode(details.code);
    if (owner && owner.id !== id) throw eventCodeTakenError(details.code);

    const updated = await this.events.update(id, details);
    if (!updated) throw eventNotFoundError();
    return updated;
  }

  async addSeats(id: string, seats: number): Promise<StoredEvent> {
    const updated = await this.events.addSeats(id, seats);
    if (!updated) throw eventNotFoundError();
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);

    // Business rule: an event with confirmed bookings cannot be deleted, so that
    // customers' booking data is not lost. Cancelled bookings do not block it.
    if (await this.bookings.hasConfirmedForEvent(id)) {
      throw new ConflictError(
        'This event has confirmed bookings and cannot be deleted',
        'EVENT_HAS_BOOKINGS',
      );
    }

    await this.events.delete(id);
  }

  private async assertExists(id: string): Promise<void> {
    if (!(await this.events.findById(id))) throw eventNotFoundError();
  }

  private assertInFuture(dateTime: Date): void {
    if (dateTime <= this.now()) {
      throw new ValidationError('The event date must be in the future');
    }
  }
}
