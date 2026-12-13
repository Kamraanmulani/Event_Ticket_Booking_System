import request from 'supertest';
import { createApp } from '../../src/app';
import { loadCorsOrigins } from '../../src/config/env';

const FRONTEND = 'http://localhost:5173';

const preflight = (origin: string) =>
  request(createApp())
    .options('/api/events')
    .set('Origin', origin)
    .set('Access-Control-Request-Method', 'POST')
    .set('Access-Control-Request-Headers', 'authorization,content-type');

describe('CORS', () => {
  it('answers the preflight from the frontend without asking for a token', async () => {
    const response = await preflight(FRONTEND);

    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe(FRONTEND);
    expect(response.headers['access-control-allow-headers']).toMatch(/authorization/i);
    expect(response.headers['access-control-allow-methods']).toContain('POST');
  });

  it('lets the frontend read error responses too', async () => {
    const response = await request(createApp()).get('/api/events').set('Origin', FRONTEND);

    expect(response.status).toBe(401);
    expect(response.headers['access-control-allow-origin']).toBe(FRONTEND);
  });

  it('does not allow other origins', async () => {
    const response = await preflight('http://evil.example.com');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('loadCorsOrigins', () => {
  it('defaults to the Vite dev server', () => {
    expect(loadCorsOrigins({})).toEqual([FRONTEND]);
  });

  it('reads a comma separated list', () => {
    expect(loadCorsOrigins({ CORS_ORIGIN: 'https://a.example, https://b.example' })).toEqual([
      'https://a.example',
      'https://b.example',
    ]);
  });
});
