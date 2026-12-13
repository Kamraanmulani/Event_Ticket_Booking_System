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
