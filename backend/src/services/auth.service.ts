import bcrypt from 'bcrypt';
import { StoredUser, UserRepository, emailTakenError } from '../repositories/user.repository';
import { RegisterInput } from '../validation/auth.schemas';

const HASH_ROUNDS = 10;

export type PublicUser = Omit<StoredUser, 'passwordHash'>;

export class AuthService {
  constructor(private readonly users: UserRepository) {}

  async register({ name, email, password }: RegisterInput): Promise<PublicUser> {
    if (await this.users.findByEmail(email)) throw emailTakenError();

    const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
    const user = await this.users.create({ name, email, passwordHash });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}
