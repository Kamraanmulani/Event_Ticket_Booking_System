import { Types } from 'mongoose';
import { BookingModel } from '../../src/models/booking.model';

const validBooking = () => ({
  user: new Types.ObjectId(),
  event: new Types.ObjectId(),
  tickets: 2,
  totalPrice: 99,
});

describe('Booking model', () => {
  it('defaults to confirmed with bookedAt set and no cancelledAt', async () => {
    const booking = await BookingModel.create(validBooking());

    expect(booking.status).toBe('confirmed');
    expect(booking.bookedAt).toBeInstanceOf(Date);
    expect(booking.cancelledAt).toBeUndefined();
  });

  it('accepts the cancelled status with a cancelledAt date', async () => {
    const booking = await BookingModel.create({
      ...validBooking(),
      status: 'cancelled',
      cancelledAt: new Date(),
    });

    expect(booking.status).toBe('cancelled');
    expect(booking.cancelledAt).toBeInstanceOf(Date);
  });

  it('rejects an unknown status', async () => {
    await expect(BookingModel.create({ ...validBooking(), status: 'pending' })).rejects.toThrow();
  });

  it('rejects fewer than 1 ticket or a fractional count', async () => {
    await expect(BookingModel.create({ ...validBooking(), tickets: 0 })).rejects.toThrow();
    await expect(BookingModel.create({ ...validBooking(), tickets: 1.5 })).rejects.toThrow();
  });
});
