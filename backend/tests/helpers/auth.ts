import { loadJwtConfig } from '../../src/config/env';
import { UserRole } from '../../src/models/user.model';
import { TokenService } from '../../src/services/token.service';

const tokens = new TokenService(loadJwtConfig());

/** An Authorization header value for a user with the given role. */
export const bearer = (role: UserRole, id = '64b000000000000000000001') =>
  `Bearer ${tokens.sign({ id, role })}`;
