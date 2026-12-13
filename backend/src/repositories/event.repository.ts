import { isValidObjectId } from 'mongoose';
import { ConflictError, NotFoundError } from '../errors/app-error';
import { onDuplicateKey } from './duplicate-key';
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

export type EventDetails = Omit<NewEvent, 'seatsAvailable'>;

export interface StoredEvent extends NewEvent {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EventSearch {
  q?: string;
  venue?: string;
  category?: EventCategory;
  from?: Date;
  to?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export interface EventFilter extends EventSearch {
  startsAfter: Date;
}

export interface EventRepository {
  /** Matching events, earliest first. */
  find(filter: EventFilter): Promise<StoredEvent[]>;
  findByCode(code: string): Promise<StoredEvent | null>;
  create(event: NewEvent): Promise<StoredEvent>;
  findById(id: string): Promise<StoredEvent | null>;
  update(id: string, details: EventDetails): Promise<StoredEvent | null>;
  delete(id: string): Promise<void>;
}

export const eventCodeTakenError = (code: string) =>
  new ConflictError(`An event with code ${code} already exists`, 'EVENT_CODE_TAKEN');

export const eventNotFoundError = () => new NotFoundError('Event not found', 'EVENT_NOT_FOUND');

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
  async find(filter: EventFilter) {
    const { startsAfter, q, venue, category, from, to, minPrice, maxPrice } = filter;
    // User text is escaped so it is matched literally and cannot inject a pattern.
    const contains = (text: string) => ({
      $regex: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      $options: 'i',
    });
    const docs = await EventModel.find({
      dateTime: { $gt: startsAfter, ...(from && { $gte: from }), ...(to && { $lte: to }) },
      ...(q && { name: contains(q) }),
      ...(venue && { venue: contains(venue) }),
      ...(category && { category }),
      ...((minPrice !== undefined || maxPrice !== undefined) && {
        price: {
          ...(minPrice !== undefined && { $gte: minPrice }),
          ...(maxPrice !== undefined && { $lte: maxPrice }),
        },
      }),
    }).sort({ dateTime: 1 });
    return docs.map(toStoredEvent);
  }

  async findByCode(code: string) {
    const doc = await EventModel.findOne({ code });
    return doc ? toStoredEvent(doc) : null;
  }

  async create(event: NewEvent) {
    const insert = async () => toStoredEvent(await EventModel.create(event));
    return onDuplicateKey(insert, () => eventCodeTakenError(event.code));
  }

  async findById(id: string) {
    // A malformed id cannot match anything; without this Mongoose would throw a cast error.
    if (!isValidObjectId(id)) return null;
    const doc = await EventModel.findById(id);
    return doc ? toStoredEvent(doc) : null;
  }

  async update(id: string, details: EventDetails) {
    const save = () =>
      EventModel.findByIdAndUpdate(id, details, { new: true, runValidators: true });
    const doc = await onDuplicateKey(
      async () => save(),
      () => eventCodeTakenError(details.code),
    );
    return doc ? toStoredEvent(doc) : null;
  }

  async delete(id: string) {
    await EventModel.findByIdAndDelete(id);
  }
}
