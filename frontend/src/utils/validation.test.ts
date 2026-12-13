import { describe, expect, it } from 'vitest';
import { validateLogin, validateRegister } from './validation';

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

describe('validateRegister', () => {
  const account = { ...valid, name: 'Asha' };

  it('accepts a complete account', () => {
    expect(validateRegister(account)).toEqual({});
  });

  it('requires a name that is not just spaces', () => {
    expect(validateRegister({ ...account, name: '  ' })).toEqual({ name: 'Enter your name' });
  });

  it('applies the login rules to the email and password', () => {
    expect(validateRegister({ name: 'Asha', email: 'asha', password: 'short' })).toEqual({
      email: 'Enter a valid email address, like name@example.com',
      password: 'Password must be at least 8 characters',
    });
  });

  it('rejects a password over 72 bytes, the most the server can hash', () => {
    expect(validateRegister({ ...account, password: 'é'.repeat(37) })).toEqual({
      password: 'Password is too long',
    });
  });
});
