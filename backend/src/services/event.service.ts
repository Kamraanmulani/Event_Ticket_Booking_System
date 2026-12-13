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

function orNotFound(event: StoredEvent | null): StoredEvent {
  if (!event) throw eventNotFoundError();
  return event;
}

const hasBookingsError = () =>
  new ConflictError(
    'This event has confirmed bookings and cannot be deleted',
    'EVENT_HAS_BOOKINGS',
  );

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

    return orNotFound(await this.events.update(id, details));
  }

  async addSeats(id: string, seats: number): Promise<StoredEvent> {
    return orNotFound(await this.events.addSeats(id, seats));
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);

    // Business rule: an event with confirmed bookings cannot be deleted, so that
    // customers' booking data is not lost. Cancelled bookings do not block it.
    if (await this.bookings.hasConfirmedForEvent(id)) throw hasBookingsError();

    // The repository also refuses if a booking took seats but is not saved yet.
    if (!(await this.events.delete(id))) throw hasBookingsError();
  }

  private async assertExists(id: string): Promise<void> {
    orNotFound(await this.events.findById(id));
  }

  private assertInFuture(dateTime: Date): void {
    if (dateTime <= this.now()) {
      throw new ValidationError('The event date must be in the future');
    }
  }
}
