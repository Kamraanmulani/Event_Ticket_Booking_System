import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';

const account = { name: 'Asha', email: 'asha@example.com', password: 's3cret-password' };

const login = (body: object) => request(createApp()).post('/api/auth/login').send(body);

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(createApp()).post('/api/auth/register').send(account).expect(201);
  });

  it('returns a token and the user without the password hash', async () => {
    const response = await login({ email: account.email, password: account.password });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      token: expect.any(String),
      user: {
        id: expect.any(String),
        name: 'Asha',
        email: account.email,
        role: 'USER',
        createdAt: expect.any(String),
      },
    });
  });

  it('signs the user id and role with the secret and expiry from the environment', async () => {
    const { body } = await login({ email: account.email, password: account.password });

    const payload = jwt.verify(body.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    expect(payload).toMatchObject({ sub: body.user.id, role: 'USER' });
    expect(payload.exp! - payload.iat!).toBe(24 * 60 * 60);
  });

  it('accepts the email in any letter case', async () => {
    const response = await login({ email: 'ASHA@example.com', password: account.password });

    expect(response.status).toBe(200);
  });

  it('answers a wrong password and an unknown email with the same 401', async () => {
    const wrongPassword = await login({ email: account.email, password: 'not-the-password' });
    const unknownEmail = await login({ email: 'nobody@example.com', password: account.password });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
    expect(wrongPassword.body).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
    });
  });

  it.each([
    ['email is missing', { password: account.password }],
    ['password is missing', { email: account.email }],
    ['body is empty', {}],
  ])('returns 400 when the %s', async (_case, body) => {
    const response = await login(body);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
  });
});
