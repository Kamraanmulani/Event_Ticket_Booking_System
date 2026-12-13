import request from 'supertest';
import { createApp } from '../../src/app';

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
});
