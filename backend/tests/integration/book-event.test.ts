import request from 'supertest';
import { createApp } from '../../src/app';
import { BookingModel } from '../../src/models/booking.model';
import { EventModel } from '../../src/models/event.model';
import { bearer } from '../helpers/auth';
import { eventInput } from '../helpers/events';

const USER_ID = '64b0000000000000000000a1';

const createEvent = (overrides = {}) =>
  EventModel.create({ ...eventInput(), price: 19.99, seatsAvailable: 10, ...overrides });

const book = (eventId: string, body: object, userId = USER_ID) =>
  request(createApp())
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', bearer('USER', userId))
    .send(body);

const seatsOf = async (id: string) => (await EventModel.findById(id).orFail()).seatsAvailable;

/** A rejected booking must leave no trace. */
const expectNothingBooked = async (eventId: string, seats = 10) => {
  await expect(seatsOf(eventId)).resolves.toBe(seats);
  await expect(BookingModel.countDocuments()).resolves.toBe(0);
};

describe('POST /api/events/:id/book', () => {
  it('returns 201 with a confirmed booking for the logged-in user', async () => {
    const event = await createEvent();

    const response = await book(event.id, { tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      userId: USER_ID,
      eventId: event.id,
      tickets: 2,
      totalPrice: 39.98,
      status: 'confirmed',
      bookedAt: expect.any(String),
    });
  });

  it('reduces seatsAvailable by the number of tickets', async () => {
    const event = await createEvent();

    await book(event.id, { tickets: 3 });

    await expect(seatsOf(event.id)).resolves.toBe(7);
  });

  it('stores the booking', async () => {
    const event = await createEvent();

    const { body } = await book(event.id, { tickets: 2 });

    await expect(BookingModel.findById(body.id)).resolves.toMatchObject({
      tickets: 2,
      totalPrice: 39.98,
      status: 'confirmed',
    });
  });

  it('rounds the total to whole cents', async () => {
    const event = await createEvent();

    // 19.99 * 3 is 59.97000000000001 in floating point
    const response = await book(event.id, { tickets: 3 });

    expect(response.body.totalPrice).toBe(59.97);
  });

  it('keeps the old total when the admin changes the price later', async () => {
    const event = await createEvent();
    const { body } = await book(event.id, { tickets: 2 });

    await request(createApp())
      .put(`/api/events/${event.id}`)
      .set('Authorization', bearer('ADMIN'))
      .send({ ...eventInput(), price: 100 })
      .expect(200);
    const later = await book(event.id, { tickets: 2 });

    expect(later.body.totalPrice).toBe(200);
    await expect(BookingModel.findById(body.id)).resolves.toMatchObject({ totalPrice: 39.98 });
  });

  it('allows booking exactly the seats that are left', async () => {
    const event = await createEvent();

    const response = await book(event.id, { tickets: 10 });

    expect(response.status).toBe(201);
    await expect(seatsOf(event.id)).resolves.toBe(0);
  });

  it.each([
    ['0', { tickets: 0 }],
    ['-1', { tickets: -1 }],
    ['1.5', { tickets: 1.5 }],
    ['"abc"', { tickets: 'abc' }],
    ['missing', {}],
  ])('returns 400 when tickets is %s', async (_case, body) => {
    const event = await createEvent();

    const response = await book(event.id, body);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
    await expectNothingBooked(event.id);
  });

  // 409 rather than 400: the request is well formed, it conflicts with the current seat count.
  it('returns 409 when asking for more tickets than are left', async () => {
    const event = await createEvent();

    const response = await book(event.id, { tickets: 11 });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ code: 'SEATS_EXCEEDED', message: 'Only 10 seats are left' });
    await expectNothingBooked(event.id);
  });

  it('returns 409 for an event that has already started', async () => {
    const event = await createEvent({ dateTime: new Date(Date.now() - 60_000) });

    const response = await book(event.id, { tickets: 1 });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe('EVENT_ALREADY_STARTED');
    await expectNothingBooked(event.id);
  });

  it.each(['64b0000000000000000000ff', 'not-an-id'])(
    'returns 404 for the unknown event %s',
    async (id) => {
      const response = await book(id, { tickets: 1 });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('EVENT_NOT_FOUND');
    },
  );

  it('returns 401 without a token', async () => {
    const event = await createEvent();

    const response = await request(createApp())
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 1 });

    expect(response.status).toBe(401);
    await expectNothingBooked(event.id);
  });

  it('gives the last seats to only one of two simultaneous bookings', async () => {
    const event = await createEvent({ seatsAvailable: 2 });

    const responses = await Promise.all([
      book(event.id, { tickets: 2 }, '64b0000000000000000000a1'),
      book(event.id, { tickets: 2 }, '64b0000000000000000000b2'),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    await expect(seatsOf(event.id)).resolves.toBe(0);
    await expect(BookingModel.countDocuments()).resolves.toBe(1);
  });

  it('never oversells under a burst of requests', async () => {
    const event = await createEvent({ seatsAvailable: 5 });

    const responses = await Promise.all(
      Array.from({ length: 20 }, () => book(event.id, { tickets: 1 })),
    );

    expect(responses.filter((response) => response.status === 201)).toHaveLength(5);
    await expect(seatsOf(event.id)).resolves.toBe(0);
    await expect(BookingModel.countDocuments()).resolves.toBe(5);
  });

  it('gives the seats back in the database when the booking cannot be saved', async () => {
    const event = await createEvent();
    const create = jest.spyOn(BookingModel, 'create').mockRejectedValue(new Error('disk full'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});

    const response = await book(event.id, { tickets: 4 });

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ code: 'INTERNAL_ERROR', message: 'Something went wrong' });
    create.mockRestore();
    log.mockRestore();
    await expectNothingBooked(event.id);
  });
});
