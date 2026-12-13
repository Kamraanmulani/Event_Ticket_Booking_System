import { ConflictError, NotFoundError } from '../../src/errors/app-error';
import { BookingService } from '../../src/services/booking.service';
import { FakeBookings, FakeSeats, NOW } from '../helpers/booking-fakes';

const request = { userId: 'user-1', eventId: 'event-1', tickets: 2 };

const setup = () => {
  const seats = new FakeSeats();
  const bookings = new FakeBookings();
  return { seats, bookings, service: new BookingService(seats, bookings, () => NOW) };
};

describe('BookingService.book', () => {
  it('takes the seats and records the price at that moment', async () => {
    const { seats, service } = setup();

    const booking = await service.book(request);

    expect(booking).toMatchObject({ ...request, totalPrice: 50, status: 'confirmed' });
    expect(seats.event.seatsAvailable).toBe(8);
  });

  it('rejects more tickets than are left', async () => {
    const { bookings, service } = setup();

    await expect(service.book({ ...request, tickets: 11 })).rejects.toBeInstanceOf(ConflictError);
    expect(bookings.saved).toHaveLength(0);
  });

  it('rejects an event that has started', async () => {
    const { seats, service } = setup();
    seats.event.dateTime = NOW;

    await expect(service.book(request)).rejects.toMatchObject({ code: 'EVENT_ALREADY_STARTED' });
  });

  it('reports an unknown event', async () => {
    const { service } = setup();

    await expect(service.book({ ...request, eventId: 'missing' })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
