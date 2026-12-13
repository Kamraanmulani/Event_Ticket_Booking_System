import bcrypt from 'bcrypt';
import { StoredUser, UserRepository, emailTakenError } from '../repositories/user.repository';
import { RegisterInput } from '../validation/auth.schemas';

const HASH_ROUNDS = 10;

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
  constructor(private readonly users: UserRepository) {}

  async register({ name, email, password }: RegisterInput): Promise<PublicUser> {
    if (await this.users.findByEmail(email)) throw emailTakenError();

    const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);

    return toPublicUser(await this.users.create({ name, email, passwordHash }));
  }
}
