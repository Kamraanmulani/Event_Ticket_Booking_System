import request from 'supertest';
import { createApp } from '../../src/app';
import { bearer } from '../helpers/auth';

describe('API error format', () => {
  it('answers an unknown route with a JSON 404', async () => {
    const response = await request(createApp()).get('/api/nowhere');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ code: 'NOT_FOUND', message: expect.any(String) });
  });

  it('answers a body that is too large with a JSON 413', async () => {
    const response = await request(createApp())
      .post('/api/auth/register')
      .send({ name: 'a'.repeat(200_000) });

    expect(response.status).toBe(413);
    expect(response.body).toEqual({ code: 'PAYLOAD_TOO_LARGE', message: expect.any(String) });
  });

  it.each([
    ['an unsupported charset', 'Content-Type', 'application/json; charset=latin1'],
    ['an unsupported content encoding', 'Content-Encoding', 'nonsense'],
  ])('answers %s with a JSON 415', async (_case, header, value) => {
    const response = await request(createApp())
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .set(header, value)
      .send('{}');

    expect(response.status).toBe(415);
    expect(response.body).toEqual({ code: 'BAD_REQUEST', message: expect.any(String) });
  });

  it('answers a malformed URL with a JSON 400', async () => {
    const response = await request(createApp())
      .delete('/api/events/%E0%A4%A')
      .set('Authorization', bearer('ADMIN'));

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'BAD_REQUEST', message: expect.any(String) });
  });
});
