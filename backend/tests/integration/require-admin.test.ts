import express from 'express';
import request from 'supertest';
import { loadJwtConfig } from '../../src/config/env';
import { authenticate } from '../../src/middleware/authenticate';
import { errorHandler } from '../../src/middleware/error-handler';
import { requireAdmin } from '../../src/middleware/require-admin';
import { TokenService } from '../../src/services/token.service';

const tokens = new TokenService(loadJwtConfig());

// A route that exists only in this test, to exercise the middleware on its own.
const app = express();
app.get('/admin-only', authenticate(tokens), requireAdmin, (_req, res) => {
  res.json({ ok: true });
});
app.get('/unauthenticated', requireAdmin, (_req, res) => {
  res.json({ ok: true });
});
app.use(errorHandler);

const bearer = (role: 'USER' | 'ADMIN') => `Bearer ${tokens.sign({ id: 'user-1', role })}`;

describe('requireAdmin middleware', () => {
  it('lets an admin through', async () => {
    const response = await request(app).get('/admin-only').set('Authorization', bearer('ADMIN'));

    expect(response.status).toBe(200);
  });

  it('returns 403 for a normal user', async () => {
    const response = await request(app).get('/admin-only').set('Authorization', bearer('USER'));

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ code: 'FORBIDDEN', message: expect.any(String) });
  });

  it('still returns 401 without a token', async () => {
    const response = await request(app).get('/admin-only');

    expect(response.status).toBe(401);
  });

  it('refuses a request that skipped authentication', async () => {
    const response = await request(app).get('/unauthenticated');

    expect(response.status).toBe(403);
  });
});
