import { ValidationError } from '../errors/app-error';
import {
  EventRepository,
  NewEvent,
  StoredEvent,
  eventCodeTakenError,
} from '../repositories/event.repository';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    // Injected so tests can decide what "now" is.
    private readonly now: () => Date = () => new Date(),
  ) {}

  async create(event: NewEvent): Promise<StoredEvent> {
    if (event.dateTime <= this.now()) {
      throw new ValidationError('The event date must be in the future');
    }
    if (await this.events.findByCode(event.code)) throw eventCodeTakenError(event.code);

    return this.events.create(event);
  }
}
