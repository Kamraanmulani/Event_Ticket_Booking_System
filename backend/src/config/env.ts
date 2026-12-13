import 'dotenv/config';

export interface JwtConfig {
  secret: string;
  expiresIn: string;
}

export function loadJwtConfig(env: NodeJS.ProcessEnv = process.env): JwtConfig {
  // No fallback secret on purpose: a guessable default would let anyone forge an admin token.
  if (!env.JWT_SECRET) throw new Error('JWT_SECRET must be set (see .env.example)');

  return { secret: env.JWT_SECRET, expiresIn: env.JWT_EXPIRES_IN || '1d' };
}

export interface ServerConfig {
  port: number;
  mongoUri: string;
}

export function loadServerConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a whole number between 1 and 65535');
  }
  if (!env.MONGODB_URI) throw new Error('MONGODB_URI must be set (see .env.example)');

  return { port, mongoUri: env.MONGODB_URI };
}

export interface SeedAccount {
  name: string;
  email: string;
  password: string;
}

export interface SeedConfig {
  admin: SeedAccount;
  demoUser: SeedAccount;
}

const MIN_PASSWORD_LENGTH = 8;

function readAccount(env: NodeJS.ProcessEnv, prefix: string, defaultName: string): SeedAccount {
  const required = (key: string) => {
    const value = env[`${prefix}_${key}`];
    if (!value) throw new Error(`${prefix}_${key} must be set (see .env.example)`);
    return value;
  };
  const email = required('EMAIL').trim().toLowerCase();
  const password = required('PASSWORD');
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`${prefix}_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  return { name: env[`${prefix}_NAME`] || defaultName, email, password };
}

// Passwords come from the environment so that none is committed to the repository.
export function loadSeedConfig(env: NodeJS.ProcessEnv = process.env): SeedConfig {
  return {
    admin: readAccount(env, 'ADMIN', 'Admin'),
    demoUser: readAccount(env, 'DEMO_USER', 'Demo User'),
  };
}

/** Browser origins allowed to call the API. Never "*": only known frontends. */
export function loadCorsOrigins(env: NodeJS.ProcessEnv = process.env): string[] {
  const origins = env.CORS_ORIGIN || 'http://localhost:5173';
  return origins.split(',').map((origin) => origin.trim());
}
