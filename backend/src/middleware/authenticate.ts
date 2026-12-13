import { RequestHandler } from 'express';
import { UnauthorizedError } from '../errors/app-error';
import { AuthUser, TokenService } from '../services/token.service';

declare module 'express-serve-static-core' {
  interface Request {
    /** Set by authenticate. */
    user?: AuthUser;
  }
}

export const authenticate =
  (tokens: TokenService): RequestHandler =>
  (req, _res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedError('A Bearer token is required');
    }

    try {
      req.user = tokens.verify(token);
    } catch {
      throw new UnauthorizedError('Token is invalid or has expired');
    }
    next();
  };
