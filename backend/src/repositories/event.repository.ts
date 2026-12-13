import { isValidObjectId } from 'mongoose';
import { eventCodeTakenError } from '../errors/domain-errors';
import { onDuplicateKey } from './duplicate-key';
import { buildEventQuery } from './event-query';
import { EventModel } from '../models/event.model';
import { EventCategory } from '../domain/constants';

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
  /** Returns false, deleting nothing, while any booking holds seats. */
  delete(id: string): Promise<boolean>;
  /** Adds to the current count in one atomic step. */
  addSeats(id: string, seats: number): Promise<StoredEvent | null>;
}

/** The part of event storage that booking needs. */
export interface SeatInventory {
  findById(id: string): Promise<StoredEvent | null>;
  findByIds(ids: string[]): Promise<StoredEvent[]>;
  /** Takes the seats only if the event has not started and still has enough. */
  reserveSeats(id: string, tickets: number, now: Date): Promise<StoredEvent | null>;
  releaseSeats(id: string, tickets: number): Promise<void>;
}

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

export class MongoEventRepository implements EventRepository, SeatInventory {
  async find(filter: EventFilter) {
    const docs = await EventModel.find(buildEventQuery(filter)).sort({ dateTime: 1 });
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
    // Checked in the same operation as the delete, so a booking cannot slip in between.
    const { deletedCount } = await EventModel.deleteOne({
      _id: id,
      seatsBooked: { $not: { $gt: 0 } },
    });
    return deletedCount === 1;
  }

  async addSeats(id: string, seats: number) {
    if (!isValidObjectId(id)) return null;
    // $inc, not read-then-write, so a booking or another addition cannot be overwritten.
    const doc = await EventModel.findByIdAndUpdate(
      id,
      { $inc: { seatsAvailable: seats } },
      { new: true },
    );
    return doc ? toStoredEvent(doc) : null;
  }

  async reserveSeats(id: string, tickets: number, now: Date) {
    if (!isValidObjectId(id)) return null;
    // Condition and decrement happen in one operation on one document, so it is atomic.
    const doc = await EventModel.findOneAndUpdate(
      { _id: id, dateTime: { $gt: now }, seatsAvailable: { $gte: tickets } },
      { $inc: { seatsAvailable: -tickets, seatsBooked: tickets } },
      { new: true },
    );
    return doc ? toStoredEvent(doc) : null;
  }

  async releaseSeats(id: string, tickets: number) {
    await EventModel.updateOne(
      { _id: id },
      { $inc: { seatsAvailable: tickets, seatsBooked: -tickets } },
    );
  }

  async findByIds(ids: string[]) {
    const docs = await EventModel.find({ _id: { $in: ids } });
    return docs.map(toStoredEvent);
  }

  /** Seeding only: refreshes the details but never resets the seats of an existing event. */
  async upsertByCode({ code, seatsAvailable, ...details }: NewEvent) {
    await EventModel.updateOne(
      { code },
      { $set: details, $setOnInsert: { seatsAvailable } },
      { upsert: true, runValidators: true },
    );
  }
}
