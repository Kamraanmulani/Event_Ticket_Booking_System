import { loadJwtConfig } from '../../src/config/env';

describe('loadJwtConfig', () => {
  it('reads the secret and expiry from the environment', () => {
    expect(loadJwtConfig({ JWT_SECRET: 'abc', JWT_EXPIRES_IN: '2h' })).toEqual({
      secret: 'abc',
      expiresIn: '2h',
    });
  });

  it('defaults the expiry to one day', () => {
    expect(loadJwtConfig({ JWT_SECRET: 'abc' }).expiresIn).toBe('1d');
  });

  it('refuses to start without a secret', () => {
    expect(() => loadJwtConfig({})).toThrow('JWT_SECRET');
  });
});
