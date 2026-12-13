import { ConflictError } from '../errors/app-error';
import { EventCategory, EventModel } from '../models/event.model';

export interface NewEvent {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
}

export interface StoredEvent extends NewEvent {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EventRepository {
  findByCode(code: string): Promise<StoredEvent | null>;
  create(event: NewEvent): Promise<StoredEvent>;
}

export const eventCodeTakenError = (code: string) =>
  new ConflictError(`An event with code ${code} already exists`, 'EVENT_CODE_TAKEN');

const DUPLICATE_KEY = 11000;

const toStoredEvent = (doc: InstanceType<typeof EventModel>): StoredEvent => ({
  id: doc.id,
  code: doc.code,
  name: doc.name,
  venue: doc.venue,
  category: doc.category,
  dateTime: doc.dateTime,
  price: doc.price,
  seatsAvailable: doc.seatsAvailable,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

export class MongoEventRepository implements EventRepository {
  async findByCode(code: string) {
    const doc = await EventModel.findOne({ code });
    return doc ? toStoredEvent(doc) : null;
  }

  async create(event: NewEvent) {
    try {
      return toStoredEvent(await EventModel.create(event));
    } catch (error) {
      if ((error as { code?: number }).code === DUPLICATE_KEY) {
        throw eventCodeTakenError(event.code);
      }
      throw error;
    }
  }
}
