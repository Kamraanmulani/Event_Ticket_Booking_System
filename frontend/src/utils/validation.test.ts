import { describe, expect, it } from 'vitest';
import { validateLogin } from './validation';

const valid = { email: 'asha@example.com', password: 'secret-password' };

describe('validateLogin', () => {
  it('accepts a proper email and password', () => {
    expect(validateLogin(valid)).toEqual({});
  });

  it.each([
    ['', 'Enter your email address'],
    ['   ', 'Enter your email address'],
    ['asha', 'Enter a valid email address, like name@example.com'],
    ['asha@example', 'Enter a valid email address, like name@example.com'],
    ['as ha@example.com', 'Enter a valid email address, like name@example.com'],
  ])('rejects the email "%s"', (email, message) => {
    expect(validateLogin({ ...valid, email })).toEqual({ email: message });
  });

  it.each([
    ['', 'Enter your password'],
    ['1234567', 'Password must be at least 8 characters'],
  ])('rejects the password "%s"', (password, message) => {
    expect(validateLogin({ ...valid, password })).toEqual({ password: message });
  });
});
