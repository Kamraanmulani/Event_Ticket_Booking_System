import request from 'supertest';
import { createApp } from '../../src/app';
import { BookingModel } from '../../src/models/booking.model';
import { EventModel } from '../../src/models/event.model';
import { bearer } from '../helpers/auth';
import { eventInput } from '../helpers/events';

const ME = '64b0000000000000000000a1';
const SOMEONE_ELSE = '64b0000000000000000000b2';

const createEvent = () => EventModel.create({ ...eventInput(), seatsAvailable: 10 });

const book = async (eventId: string, tickets: number, user = ME) => {
  const response = await request(createApp())
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', bearer('USER', user))
    .send({ tickets })
    .expect(201);
  return response.body.id as string;
};

const cancel = (bookingId: string, authorization = bearer('USER', ME)) =>
  request(createApp())
    .post(`/api/bookings/${bookingId}/cancel`)
    .set('Authorization', authorization);

const seatsOf = async (id: string) => (await EventModel.findById(id).orFail()).seatsAvailable;
const statusOf = async (id: string) => (await BookingModel.findById(id).orFail()).status;

describe('POST /api/bookings/:id/cancel', () => {
  it('marks the booking cancelled and returns it', async () => {
    const event = await createEvent();
    const id = await book(event.id, 3);

    const response = await cancel(id);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id,
      status: 'cancelled',
      cancelledAt: expect.any(String),
    });
    await expect(statusOf(id)).resolves.toBe('cancelled');
  });

  it('returns exactly the cancelled tickets to seatsAvailable', async () => {
    const event = await createEvent();
    const id = await book(event.id, 3);
    await book(event.id, 2, SOMEONE_ELSE);

    await cancel(id);

    await expect(seatsOf(event.id)).resolves.toBe(8);
  });

  // 403, not 404: the booking exists, the caller is just not allowed to cancel it.
  it.each([
    ['another user', bearer('USER', SOMEONE_ELSE)],
    ['an admin who did not make it', bearer('ADMIN', SOMEONE_ELSE)],
  ])('returns 403 to %s and changes nothing', async (_who, authorization) => {
    const event = await createEvent();
    const id = await book(event.id, 3);

    const response = await cancel(id, authorization);

    expect(response.status).toBe(403);
    expect(response.body.code).toBe('FORBIDDEN');
    await expect(statusOf(id)).resolves.toBe('confirmed');
    await expect(seatsOf(event.id)).resolves.toBe(7);
  });

  it('returns 409 once the event has started', async () => {
    const event = await createEvent();
    const id = await book(event.id, 3);
    await event.updateOne({ dateTime: new Date(Date.now() - 60_000) });

    const response = await cancel(id);

    expect(response.status).toBe(409);
    expect(response.body.code).toBe('EVENT_ALREADY_STARTED');
    await expect(statusOf(id)).resolves.toBe('confirmed');
    await expect(seatsOf(event.id)).resolves.toBe(7);
  });

  it('returns 409 the second time and returns the seats only once', async () => {
    const event = await createEvent();
    const id = await book(event.id, 3);
    await cancel(id);

    const response = await cancel(id);

    expect(response.status).toBe(409);
    expect(response.body.code).toBe('ALREADY_CANCELLED');
    await expect(seatsOf(event.id)).resolves.toBe(10);
  });

  it('returns the seats only once for two simultaneous cancellations', async () => {
    const event = await createEvent();
    const id = await book(event.id, 3);

    const responses = await Promise.all([cancel(id), cancel(id)]);

    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    await expect(seatsOf(event.id)).resolves.toBe(10);
  });

  it.each(['64b0000000000000000000ff', 'not-an-id'])(
    'returns 404 for the unknown booking %s',
    async (id) => {
      const response = await cancel(id);

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('BOOKING_NOT_FOUND');
    },
  );

  it('returns 401 without a token', async () => {
    const response = await request(createApp()).post(
      '/api/bookings/64b0000000000000000000ff/cancel',
    );

    expect(response.status).toBe(401);
  });
});
