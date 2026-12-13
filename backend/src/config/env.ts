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
