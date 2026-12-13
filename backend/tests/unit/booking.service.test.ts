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

describe('BookingService.book when saving the booking fails', () => {
  const failure = new Error('insert failed');
  let log: jest.SpyInstance;

  beforeEach(() => {
    log = jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => log.mockRestore());

  it('gives the seats back and reports the original error', async () => {
    const { seats, bookings, service } = setup();
    jest.spyOn(bookings, 'create').mockRejectedValue(failure);

    await expect(service.book(request)).rejects.toBe(failure);
    expect(seats.event.seatsAvailable).toBe(10);
  });

  it('keeps the seats and succeeds when the booking was saved after all', async () => {
    const { seats, bookings, service } = setup();
    const save = bookings.create.bind(bookings);
    // The write reaches the database but the reply is lost.
    jest.spyOn(bookings, 'create').mockImplementation(async (booking) => {
      await save(booking);
      throw failure;
    });

    await expect(service.book(request)).resolves.toMatchObject({ status: 'confirmed' });
    expect(seats.event.seatsAvailable).toBe(8);
  });

  it('keeps the seats when it cannot tell whether the booking was saved', async () => {
    const { seats, bookings, service } = setup();
    jest.spyOn(bookings, 'create').mockRejectedValue(failure);
    jest.spyOn(bookings, 'findById').mockRejectedValue(new Error('database unreachable'));

    await expect(service.book(request)).rejects.toBe(failure);
    // Selling too few is recoverable; selling the same seat twice is not.
    expect(seats.event.seatsAvailable).toBe(8);
    expect(log).toHaveBeenCalled();
  });

  it('logs and reports the original error when the seats cannot be given back', async () => {
    const { seats, bookings, service } = setup();
    jest.spyOn(bookings, 'create').mockRejectedValue(failure);
    jest.spyOn(seats, 'releaseSeats').mockRejectedValue(new Error('still down'));

    await expect(service.book(request)).rejects.toBe(failure);
    expect(log).toHaveBeenCalled();
  });
});

describe('BookingService.listForUser', () => {
  it("returns the user's bookings with their events", async () => {
    const { seats, service } = setup();
    await service.book(request);
    await service.book({ ...request, userId: 'user-2' });

    const bookings = await service.listForUser('user-1');

    expect(bookings).toHaveLength(1);
    expect(bookings[0]).toMatchObject({ userId: 'user-1', event: seats.event });
  });
});

describe('BookingService.cancel', () => {
  const booked = async () => {
    const context = setup();
    const { id } = await context.service.book(request);
    return { ...context, id };
  };

  it('cancels the booking and gives the seats back', async () => {
    const { seats, service, id } = await booked();

    await expect(service.cancel(id, 'user-1')).resolves.toMatchObject({
      status: 'cancelled',
      cancelledAt: NOW,
    });
    expect(seats.event.seatsAvailable).toBe(10);
  });

  it('rejects someone who did not make the booking', async () => {
    const { service, id } = await booked();

    await expect(service.cancel(id, 'user-2')).rejects.toMatchObject({ status: 403 });
  });

  it('rejects once the event has started', async () => {
    const { seats, service, id } = await booked();
    seats.event.dateTime = NOW;

    await expect(service.cancel(id, 'user-1')).rejects.toMatchObject({
      code: 'EVENT_ALREADY_STARTED',
    });
  });

  it('rejects a second cancellation', async () => {
    const { service, id } = await booked();
    await service.cancel(id, 'user-1');

    await expect(service.cancel(id, 'user-1')).rejects.toMatchObject({
      code: 'ALREADY_CANCELLED',
    });
  });

  it('reports an unknown booking', async () => {
    const { service } = setup();

    await expect(service.cancel('missing', 'user-1')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('keeps the booking cancelled and logs it when the seats cannot be given back', async () => {
    const { seats, service, id } = await booked();
    jest.spyOn(seats, 'releaseSeats').mockRejectedValue(new Error('down'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(service.cancel(id, 'user-1')).resolves.toMatchObject({ status: 'cancelled' });
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});
