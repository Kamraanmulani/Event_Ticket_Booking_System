import request from 'supertest';
import { createApp } from '../../src/app';
import { BookingModel } from '../../src/models/booking.model';
import { EventModel } from '../../src/models/event.model';
import { bearer } from '../helpers/auth';
import { eventInput } from '../helpers/events';

const ME = '64b0000000000000000000a1';
const SOMEONE_ELSE = '64b0000000000000000000b2';

const createEvent = (overrides = {}) => EventModel.create({ ...eventInput(), ...overrides });

const addBooking = (user: string, event: unknown, tickets: number, bookedAt: string) =>
  BookingModel.create({ user, event, tickets, totalPrice: 10 * tickets, bookedAt });

const myBookings = () =>
  request(createApp()).get('/api/bookings/me').set('Authorization', bearer('USER', ME));

describe('GET /api/bookings/me', () => {
  it("returns only the logged-in user's bookings, newest first", async () => {
    const event = await createEvent();
    await addBooking(ME, event._id, 2, '2030-01-02T00:00:00Z');
    await addBooking(SOMEONE_ELSE, event._id, 9, '2030-01-04T00:00:00Z');
    await addBooking(ME, event._id, 3, '2030-01-03T00:00:00Z');
    await addBooking(ME, event._id, 1, '2030-01-01T00:00:00Z');

    const response = await myBookings();

    expect(response.status).toBe(200);
    expect(response.body.map((booking: { tickets: number }) => booking.tickets)).toEqual([3, 2, 1]);
  });

  it('includes the details of each event', async () => {
    const rock = await createEvent();
    const jazz = await createEvent({ code: 'JZZ-1', name: 'Jazz Night' });
    await addBooking(ME, rock._id, 1, '2030-01-01T00:00:00Z');
    await addBooking(ME, jazz._id, 1, '2030-01-02T00:00:00Z');

    const { body } = await myBookings();

    expect(body[0]).toMatchObject({
      eventId: jazz.id,
      status: 'confirmed',
      totalPrice: 10,
      event: { id: jazz.id, name: 'Jazz Night', venue: 'City Arena', category: 'concert' },
    });
    expect(body[1].event.name).toBe('Rock Night');
  });

  it('returns event as null when the event was deleted', async () => {
    const event = await createEvent();
    await addBooking(ME, event._id, 1, '2030-01-01T00:00:00Z');
    await event.deleteOne();

    const { body } = await myBookings();

    expect(body[0]).toMatchObject({ eventId: event.id, event: null });
  });

  it('returns an empty list when there are no bookings', async () => {
    const response = await myBookings();

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('returns 401 without a token', async () => {
    const response = await request(createApp()).get('/api/bookings/me');

    expect(response.status).toBe(401);
  });
});
