import bcrypt from 'bcrypt';
import { UnauthorizedError } from '../errors/app-error';
import { TokenService } from './token.service';
import { StoredUser, UserRepository, emailTakenError } from '../repositories/user.repository';
import { LoginInput, RegisterInput } from '../validation/auth.schemas';

const HASH_ROUNDS = 10;
// Compared against when the email is unknown, so both failures take about as long.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', HASH_ROUNDS);

export type PublicUser = Omit<StoredUser, 'passwordHash'>;

// Lists the safe fields explicitly, so a field added to users later is not exposed by accident.
const toPublicUser = ({ id, name, email, role, createdAt }: StoredUser): PublicUser => ({
  id,
  name,
  email,
  role,
  createdAt,
});

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService,
  ) {}

  async register({ name, email, password }: RegisterInput): Promise<PublicUser> {
    if (await this.users.findByEmail(email)) throw emailTakenError();

    const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);

    return toPublicUser(await this.users.create({ name, email, passwordHash }));
  }

  async login({ email, password }: LoginInput): Promise<{ token: string; user: PublicUser }> {
    const user = await this.verifyCredentials(email, password);

    return { token: this.tokens.sign(user), user: toPublicUser(user) };
  }

  private async verifyCredentials(email: string, password: string): Promise<StoredUser> {
    const user = await this.users.findByEmail(email);
    const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !matches) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    return user;
  }
}
