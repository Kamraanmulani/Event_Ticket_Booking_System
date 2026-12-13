import request from 'supertest';
import { createApp } from '../../src/app';
import { bearer } from '../helpers/auth';
import { UPCOMING, seedCatalogue } from '../helpers/catalogue';

const list = () => request(createApp()).get('/api/events').set('Authorization', bearer('USER'));

describe('GET /api/events', () => {
  it('returns only upcoming events, earliest first', async () => {
    await seedCatalogue();

    const response = await list();

    expect(response.status).toBe(200);
    expect(response.body.map((event: { name: string }) => event.name)).toEqual(UPCOMING);
    expect(response.body[0]).toMatchObject({
      id: expect.any(String),
      code: 'EVT-3',
      venue: 'Blue Hall',
      category: 'concert',
      price: 30,
      seatsAvailable: 100,
    });
  });

  it('returns an empty list when there are no events', async () => {
    const response = await list();

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('returns 401 without a token', async () => {
    const response = await request(createApp()).get('/api/events');

    expect(response.status).toBe(401);
  });
});
