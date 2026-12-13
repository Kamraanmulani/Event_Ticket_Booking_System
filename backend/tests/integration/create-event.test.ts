import request from 'supertest';
import { createApp } from '../../src/app';
import { EventModel } from '../../src/models/event.model';
import { bearer } from '../helpers/auth';
import { eventInput } from '../helpers/events';

const createEvent = (body: object, authorization = bearer('ADMIN')) =>
  request(createApp()).post('/api/events').set('Authorization', authorization).send(body);

describe('POST /api/events', () => {
  it('lets an admin create an event and returns it with 201', async () => {
    const input = eventInput();

    const response = await createEvent(input);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      ...input,
      id: expect.any(String),
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    await expect(EventModel.countDocuments()).resolves.toBe(1);
  });

  it('accepts a free event with no seats', async () => {
    const response = await createEvent({ ...eventInput(), price: 0, seatsAvailable: 0 });

    expect(response.status).toBe(201);
  });

  it('returns 403 to a normal user and saves nothing', async () => {
    const response = await createEvent(eventInput(), bearer('USER'));

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ code: 'FORBIDDEN', message: expect.any(String) });
    await expect(EventModel.countDocuments()).resolves.toBe(0);
  });

  it('returns 401 without a token', async () => {
    const response = await request(createApp()).post('/api/events').send(eventInput());

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ code: 'UNAUTHORIZED', message: expect.any(String) });
  });

  it('returns 409 naming the code when it is already used, whatever its letter case', async () => {
    await createEvent(eventInput());

    const response = await createEvent({ ...eventInput(), code: 'rck-001', name: 'Copy' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      code: 'EVENT_CODE_TAKEN',
      message: 'An event with code RCK-001 already exists',
    });
  });

  it('lets only one of two simultaneous creations with the same code succeed', async () => {
    const responses = await Promise.all([createEvent(eventInput()), createEvent(eventInput())]);

    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
  });

  it.each([
    ['code is blank', { code: '  ' }],
    ['name is empty', { name: '' }],
    ['venue is missing', { venue: undefined }],
    ['category is unknown', { category: 'party' }],
    ['date is not a date', { dateTime: 'next friday' }],
    ['date has no time zone', { dateTime: '2030-01-01T18:00:00' }],
    ['date is in the past', { dateTime: '2020-01-01T18:00:00Z' }],
    ['price is below 0', { price: -1 }],
    ['price has more than two decimals', { price: 9.999 }],
    ['price is a string', { price: '10' }],
    ['seats are below 0', { seatsAvailable: -1 }],
    ['seats are not a whole number', { seatsAvailable: 2.5 }],
    ['seats are missing', { seatsAvailable: undefined }],
  ])('returns 400 when the %s', async (_case, override) => {
    const response = await createEvent({ ...eventInput(), ...override });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
    await expect(EventModel.countDocuments()).resolves.toBe(0);
  });
});
