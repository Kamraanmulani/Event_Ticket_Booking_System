import { isValidObjectId, Types } from 'mongoose';
import { BookingModel } from '../models/booking.model';
import { BookingStatus } from '../domain/constants';

export interface BookingRepository {
  hasConfirmedForEvent(eventId: string): Promise<boolean>;
}

export interface NewBooking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
}

export interface StoredBooking extends NewBooking {
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt?: Date;
}

/** The part of booking storage that making a booking needs. */
export interface BookingStore {
  /** An id chosen before saving, so a failed save can be looked up. */
  nextId(): string;
  create(booking: NewBooking): Promise<StoredBooking>;
  findById(id: string): Promise<StoredBooking | null>;
}

/** Reading and changing bookings that already exist. */
export interface BookingLedger {
  /** Newest first. */
  findByUser(userId: string): Promise<StoredBooking[]>;
  findById(id: string): Promise<StoredBooking | null>;
  /** Returns null unless the booking was still confirmed. */
  markCancelled(id: string, cancelledAt: Date): Promise<StoredBooking | null>;
}

const toStoredBooking = (doc: InstanceType<typeof BookingModel>): StoredBooking => ({
  id: doc.id,
  userId: String(doc.user),
  eventId: String(doc.event),
  tickets: doc.tickets,
  totalPrice: doc.totalPrice,
  status: doc.status,
  bookedAt: doc.bookedAt,
  cancelledAt: doc.cancelledAt ?? undefined,
});

export class MongoBookingRepository implements BookingRepository, BookingStore, BookingLedger {
  async hasConfirmedForEvent(eventId: string) {
    return (await BookingModel.exists({ event: eventId, status: 'confirmed' })) !== null;
  }

  nextId() {
    return new Types.ObjectId().toString();
  }

  async create({ id, userId, eventId, ...rest }: NewBooking) {
    const doc = await BookingModel.create({ _id: id, user: userId, event: eventId, ...rest });
    return toStoredBooking(doc);
  }

  async findById(id: string) {
    if (!isValidObjectId(id)) return null;
    const doc = await BookingModel.findById(id);
    return doc ? toStoredBooking(doc) : null;
  }

  async findByUser(userId: string) {
    const docs = await BookingModel.find({ user: userId }).sort({ bookedAt: -1, _id: -1 });
    return docs.map(toStoredBooking);
  }

  async markCancelled(id: string, cancelledAt: Date) {
    // Filtering on the status makes this atomic: only one of two cancellations can match.
    const doc = await BookingModel.findOneAndUpdate(
      { _id: id, status: 'confirmed' },
      { status: 'cancelled', cancelledAt },
      { new: true },
    );
    return doc ? toStoredBooking(doc) : null;
  }
}
