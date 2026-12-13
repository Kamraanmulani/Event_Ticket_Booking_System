import { RequestHandler } from 'express';
import { UnauthorizedError } from '../errors/app-error';
import { AuthUser, TokenVerifier } from '../services/token.service';

declare module 'express-serve-static-core' {
  interface Request {
    /** Set by authenticate. */
    user?: AuthUser;
  }
}

function readBearerToken(header = ''): string {
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw new UnauthorizedError('A Bearer token is required');

  return token;
}

function verifyToken(tokens: TokenVerifier, token: string): AuthUser {
  try {
    return tokens.verify(token);
  } catch {
    throw new UnauthorizedError('Token is invalid or has expired');
  }
}

export const authenticate =
  (tokens: TokenVerifier): RequestHandler =>
  (req, _res, next) => {
    req.user = verifyToken(tokens, readBearerToken(req.headers.authorization));
    next();
  };
