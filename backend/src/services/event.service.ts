import { ValidationError } from '../errors/app-error';
import {
  EventDetails,
  EventRepository,
  NewEvent,
  StoredEvent,
  eventCodeTakenError,
  eventNotFoundError,
} from '../repositories/event.repository';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    // Injected so tests can decide what "now" is.
    private readonly now: () => Date = () => new Date(),
  ) {}

  async create(event: NewEvent): Promise<StoredEvent> {
    this.assertInFuture(event.dateTime);
    if (await this.events.findByCode(event.code)) throw eventCodeTakenError(event.code);

    return this.events.create(event);
  }

  async update(id: string, details: EventDetails): Promise<StoredEvent> {
    this.assertInFuture(details.dateTime);
    if (!(await this.events.findById(id))) throw eventNotFoundError();

    const owner = await this.events.findByCode(details.code);
    if (owner && owner.id !== id) throw eventCodeTakenError(details.code);

    const updated = await this.events.update(id, details);
    if (!updated) throw eventNotFoundError();
    return updated;
  }

  private assertInFuture(dateTime: Date): void {
    if (dateTime <= this.now()) {
      throw new ValidationError('The event date must be in the future');
    }
  }
}
