import request from 'supertest';
import { createApp } from '../../src/app';
import { EventModel } from '../../src/models/event.model';
import { bearer } from '../helpers/auth';
import { eventInput } from '../helpers/events';

const UNKNOWN_ID = '64b0000000000000000000ff';

const createEvent = (overrides = {}) => EventModel.create({ ...eventInput(), ...overrides });

const updateEvent = (id: string, body: object, authorization = bearer('ADMIN')) =>
  request(createApp()).put(`/api/events/${id}`).set('Authorization', authorization).send(body);

describe('PUT /api/events/:id', () => {
  it('updates the event and returns it', async () => {
    const event = await createEvent();
    const changes = { ...eventInput(), code: 'JZZ-002', name: 'Jazz Night', price: 20 };

    const response = await updateEvent(event.id, changes);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: event.id,
      code: 'JZZ-002',
      name: 'Jazz Night',
      price: 20,
    });
  });

  it('lets the event keep its own code', async () => {
    const event = await createEvent();

    const response = await updateEvent(event.id, { ...eventInput(), name: 'Renamed' });

    expect(response.status).toBe(200);
  });

  it('never changes seatsAvailable, even when the body sends it', async () => {
    const event = await createEvent({ seatsAvailable: 100 });

    const response = await updateEvent(event.id, { ...eventInput(), seatsAvailable: 5 });

    expect(response.status).toBe(200);
    expect(response.body.seatsAvailable).toBe(100);
    await expect(EventModel.findById(event.id)).resolves.toMatchObject({ seatsAvailable: 100 });
  });

  it('returns 409 for a code that belongs to another event', async () => {
    await createEvent({ code: 'TAKEN-1' });
    const event = await createEvent();

    const response = await updateEvent(event.id, { ...eventInput(), code: 'taken-1' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      code: 'EVENT_CODE_TAKEN',
      message: 'An event with code TAKEN-1 already exists',
    });
  });

  it.each([UNKNOWN_ID, 'not-an-id'])('returns 404 for the unknown id %s', async (id) => {
    const response = await updateEvent(id, eventInput());

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ code: 'EVENT_NOT_FOUND', message: 'Event not found' });
  });

  it.each([
    ['name is empty', { name: '' }],
    ['category is unknown', { category: 'party' }],
    ['price is below 0', { price: -1 }],
    ['date is in the past', { dateTime: '2020-01-01T18:00:00Z' }],
  ])('returns 400 when the %s', async (_case, override) => {
    const event = await createEvent();

    const response = await updateEvent(event.id, { ...eventInput(), ...override });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns 403 to a normal user and 401 without a token', async () => {
    const event = await createEvent();

    const asUser = await updateEvent(event.id, eventInput(), bearer('USER'));
    const anonymous = await request(createApp()).put(`/api/events/${event.id}`).send(eventInput());

    expect(asUser.status).toBe(403);
    expect(anonymous.status).toBe(401);
  });
});
