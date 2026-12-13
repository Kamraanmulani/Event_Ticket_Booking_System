import request from 'supertest';
import { createApp } from '../../src/app';
import { UserModel } from '../../src/models/user.model';
import { bearer } from '../helpers/auth';
import { eventInput } from '../helpers/events';

const account = { name: 'Asha', email: 'asha@example.com', password: 's3cret-password' };
const UNKNOWN = '64b0000000000000000000ff';

describe('API contract', () => {
  it('never puts a password or its hash in any response', async () => {
    const app = createApp();
    const as = (role: 'USER' | 'ADMIN', id: string) => ({ Authorization: bearer(role, id) });

    const registered = await request(app).post('/api/auth/register').send(account);
    const loggedIn = await request(app).post('/api/auth/login').send(account);
    const user = as('USER', registered.body.id);
    const admin = as('ADMIN', registered.body.id);
    const created = await request(app).post('/api/events').set(admin).send(eventInput());
    const event = `/api/events/${created.body.id}`;
    const booked = await request(app).post(`${event}/book`).set(user).send({ tickets: 1 });

    const responses = [
      registered,
      loggedIn,
      created,
      booked,
      await request(app).get('/api/events').set(user),
      await request(app).get('/api/events/search?q=rock').set(user),
      await request(app).put(event).set(admin).send(eventInput()),
      await request(app).post(`${event}/add-seats`).set(admin).send({ seats: 1 }),
      await request(app).get('/api/bookings/me').set(user),
      await request(app).post(`/api/bookings/${booked.body.id}/cancel`).set(user),
      await request(app).post('/api/auth/register').send(account),
      await request(app).delete(event).set(admin),
    ];

    const { passwordHash } = await UserModel.findOne().orFail();
    for (const response of responses) {
      expect(response.status).toBeLessThan(500);
      expect(response.text).not.toMatch(/password/i);
      expect(response.text).not.toContain(passwordHash);
    }
  });

  it.each([
    ['get', '/api/events', 401, undefined],
    ['post', '/api/events', 403, bearer('USER')],
    ['put', `/api/events/${UNKNOWN}`, 400, bearer('ADMIN')],
    ['delete', `/api/events/${UNKNOWN}`, 404, bearer('ADMIN')],
    ['post', `/api/events/${UNKNOWN}/add-seats`, 400, bearer('ADMIN')],
    ['post', `/api/events/${UNKNOWN}/book`, 400, bearer('USER')],
    ['post', `/api/bookings/${UNKNOWN}/cancel`, 404, bearer('USER')],
    ['post', '/api/auth/register', 400, undefined],
    ['post', '/api/auth/login', 400, undefined],
  ] as const)(
    'answers %s %s without a body with %i as { code, message }',
    async (method, url, status, authorization) => {
      const call = request(createApp())[method](url);
      const response = await (authorization ? call.set('Authorization', authorization) : call);

      expect(response.status).toBe(status);
      expect(response.body).toEqual({ code: expect.any(String), message: expect.any(String) });
    },
  );

  it('hides the details of an unexpected database failure', async () => {
    const find = jest.spyOn(UserModel, 'findOne').mockRejectedValue(new Error('mongo: secret'));
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});

    const response = await request(createApp()).post('/api/auth/login').send(account);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ code: 'INTERNAL_ERROR', message: 'Something went wrong' });
    find.mockRestore();
    log.mockRestore();
  });
});
