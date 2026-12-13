import { loadJwtConfig, loadServerConfig } from '../../src/config/env';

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

describe('loadServerConfig', () => {
  const uri = 'mongodb://localhost:27017/event_booking';

  it('reads the port and database URI from the environment', () => {
    expect(loadServerConfig({ PORT: '5000', MONGODB_URI: uri })).toEqual({
      port: 5000,
      mongoUri: uri,
    });
  });

  it('defaults the port to 4000', () => {
    expect(loadServerConfig({ MONGODB_URI: uri }).port).toBe(4000);
  });

  it('refuses to start without a database URI', () => {
    expect(() => loadServerConfig({})).toThrow('MONGODB_URI');
  });

  it.each(['abc', '-1', '70000', '4000.5'])('refuses the port %s', (port) => {
    expect(() => loadServerConfig({ PORT: port, MONGODB_URI: uri })).toThrow('PORT');
  });
});
