import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { loadJwtConfig } from '../../src/config/env';
import { authenticate } from '../../src/middleware/authenticate';
import { errorHandler } from '../../src/middleware/error-handler';
import { TokenService } from '../../src/services/token.service';

const tokens = new TokenService(loadJwtConfig());
const secret = process.env.JWT_SECRET!;

// A route that exists only in this test, to exercise the middleware on its own.
const app = express();
app.get('/protected', authenticate(tokens), (req, res) => {
  res.json(req.user);
});
app.use(errorHandler);

const get = (authorization?: string) => {
  const call = request(app).get('/protected');
  return authorization === undefined ? call : call.set('Authorization', authorization);
};

describe('authenticate middleware', () => {
  it('lets a valid Bearer token through and exposes the user', async () => {
    const response = await get(`Bearer ${tokens.sign({ id: 'user-1', role: 'USER' })}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ id: 'user-1', role: 'USER' });
  });

  const expired = jwt.sign({ role: 'USER', exp: Math.floor(Date.now() / 1000) - 60 }, secret, {
    subject: 'user-1',
  });
  const forged = jwt.sign({ role: 'ADMIN' }, 'another-secret', { subject: 'user-1' });
  const unsigned = jwt.sign({ role: 'ADMIN' }, '', { algorithm: 'none', subject: 'user-1' });

  it.each([
    ['there is no Authorization header', undefined],
    ['the scheme is not Bearer', 'Basic abc'],
    ['the token is missing', 'Bearer'],
    ['the token is not a JWT', 'Bearer not-a-token'],
    ['the token has expired', `Bearer ${expired}`],
    ['the token was signed with another secret', `Bearer ${forged}`],
    ['the token is unsigned', `Bearer ${unsigned}`],
  ])('returns 401 when %s', async (_case, header) => {
    const response = await get(header);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ code: 'UNAUTHORIZED', message: expect.any(String) });
  });
});
