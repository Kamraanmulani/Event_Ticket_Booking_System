import bcrypt from 'bcrypt';
import request from 'supertest';
import { createApp } from '../../src/app';
import { UserModel } from '../../src/models/user.model';

const validBody = { name: 'Asha', email: 'asha@example.com', password: 's3cret-password' };

const register = (body: object) => request(createApp()).post('/api/auth/register').send(body);

describe('POST /api/auth/register', () => {
  it('returns 201 and the new user without the password or its hash', async () => {
    const response = await register(validBody);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      name: 'Asha',
      email: 'asha@example.com',
      role: 'USER',
      createdAt: expect.any(String),
    });
  });

  it('stores a bcrypt hash, never the plain password', async () => {
    await register(validBody);

    const stored = await UserModel.findOne({ email: validBody.email }).orFail();
    expect(stored.passwordHash).not.toBe(validBody.password);
    await expect(bcrypt.compare(validBody.password, stored.passwordHash)).resolves.toBe(true);
  });

  it('returns 409 for a duplicate email, whatever its letter case', async () => {
    await register(validBody);

    const response = await register({ ...validBody, email: 'ASHA@Example.com' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ code: 'EMAIL_TAKEN', message: expect.any(String) });
  });

  it('lets only one of two simultaneous registrations with the same email succeed', async () => {
    const responses = await Promise.all([register(validBody), register(validBody)]);

    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
  });

  it.each([
    ['name is missing', { name: undefined }],
    ['name is blank', { name: '   ' }],
    ['email is missing', { email: undefined }],
    ['email is invalid', { email: 'not-an-email' }],
    ['password is missing', { password: undefined }],
    ['password is shorter than 8 characters', { password: 'short12' }],
    // bcrypt silently ignores everything after 72 bytes
    ['password is longer than 72 bytes', { password: 'a'.repeat(73) }],
  ])('returns 400 when the %s', async (_case, override) => {
    const response = await register({ ...validBody, ...override });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
    await expect(UserModel.countDocuments()).resolves.toBe(0);
  });

  it('returns 400 in the same error format for malformed JSON', async () => {
    const response = await request(createApp())
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
  });

  it('creates a USER even when the body asks for the ADMIN role', async () => {
    const response = await register({ ...validBody, role: 'ADMIN' });

    expect(response.status).toBe(201);
    expect(response.body.role).toBe('USER');
    const stored = await UserModel.findOne({ email: validBody.email }).orFail();
    expect(stored.role).toBe('USER');
  });
});
