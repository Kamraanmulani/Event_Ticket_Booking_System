import jwt, { SignOptions } from 'jsonwebtoken';
import { JwtConfig } from '../config/env';
import { UserRole } from '../domain/constants';

export interface AuthUser {
  id: string;
  role: UserRole;
}

// Callers depend on the one half they use, not on JWT.
export interface TokenIssuer {
  sign(user: AuthUser): string;
}

export interface TokenVerifier {
  /** Throws when the token is not valid. */
  verify(token: string): AuthUser;
}

export class TokenService implements TokenIssuer, TokenVerifier {
  constructor(private readonly config: JwtConfig) {}

  sign({ id, role }: AuthUser): string {
    return jwt.sign({ role }, this.config.secret, {
      algorithm: 'HS256',
      subject: id,
      expiresIn: this.config.expiresIn as SignOptions['expiresIn'],
    });
  }

  verify(token: string): AuthUser {
    // The algorithm is pinned so a token cannot choose how it is checked.
    const payload = jwt.verify(token, this.config.secret, { algorithms: ['HS256'] });
    const { sub, role } = payload as jwt.JwtPayload;
    return { id: sub as string, role: role as UserRole };
  }
}
