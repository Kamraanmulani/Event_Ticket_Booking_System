import jwt, { SignOptions } from 'jsonwebtoken';
import { JwtConfig } from '../config/env';
import { UserRole } from '../models/user.model';

export interface AuthUser {
  id: string;
  role: UserRole;
}

export class TokenService {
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
