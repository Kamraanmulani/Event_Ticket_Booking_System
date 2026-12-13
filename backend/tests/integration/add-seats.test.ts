import request from 'supertest';
import { createApp } from '../../src/app';
import { EventModel } from '../../src/models/event.model';
import { bearer } from '../helpers/auth';
import { eventInput } from '../helpers/events';

const createEvent = () => EventModel.create({ ...eventInput(), seatsAvailable: 10 });

const addSeats = (id: string, body: object, authorization = bearer('ADMIN')) =>
  request(createApp())
    .post(`/api/events/${id}/add-seats`)
    .set('Authorization', authorization)
    .send(body);

const seatsOf = async (id: string) => (await EventModel.findById(id).orFail()).seatsAvailable;

describe('POST /api/events/:id/add-seats', () => {
  it('adds the seats and returns the event with the new total', async () => {
    const event = await createEvent();

    const response = await addSeats(event.id, { seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: event.id, seatsAvailable: 60 });
    await expect(seatsOf(event.id)).resolves.toBe(60);
  });

  it('counts every one of several simultaneous additions', async () => {
    const event = await createEvent();

    await Promise.all([1, 2, 3, 4, 5].map((seats) => addSeats(event.id, { seats })));

    await expect(seatsOf(event.id)).resolves.toBe(25);
  });

  it.each([
    ['0', { seats: 0 }],
    ['negative', { seats: -5 }],
    ['a fraction', { seats: 1.5 }],
    ['a string', { seats: '50' }],
    ['missing', {}],
  ])('returns 400 and changes nothing when seats is %s', async (_case, body) => {
    const event = await createEvent();

    const response = await addSeats(event.id, body);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
    await expect(seatsOf(event.id)).resolves.toBe(10);
  });

  it.each(['64b0000000000000000000ff', 'not-an-id'])(
    'returns 404 for the unknown id %s',
    async (id) => {
      const response = await addSeats(id, { seats: 5 });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('EVENT_NOT_FOUND');
    },
  );

  it('returns 403 to a normal user and 401 without a token', async () => {
    const event = await createEvent();

    const asUser = await addSeats(event.id, { seats: 5 }, bearer('USER'));
    const anonymous = await request(createApp())
      .post(`/api/events/${event.id}/add-seats`)
      .send({ seats: 5 });

    expect(asUser.status).toBe(403);
    expect(anonymous.status).toBe(401);
    await expect(seatsOf(event.id)).resolves.toBe(10);
  });
});
