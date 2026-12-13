import { BookingModel } from '../models/booking.model';

export interface BookingRepository {
  hasConfirmedForEvent(eventId: string): Promise<boolean>;
}

export class MongoBookingRepository implements BookingRepository {
  async hasConfirmedForEvent(eventId: string) {
    return (await BookingModel.exists({ event: eventId, status: 'confirmed' })) !== null;
  }
}
