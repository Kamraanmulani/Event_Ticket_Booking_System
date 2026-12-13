import bcrypt from 'bcrypt';
import { ConflictError } from '../../src/errors/app-error';
import { NewUser, StoredUser, UserRepository } from '../../src/repositories/user.repository';
import { AuthService } from '../../src/services/auth.service';

class FakeUserRepository implements UserRepository {
  readonly users: StoredUser[] = [];

  async findByEmail(email: string) {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async create(user: NewUser) {
    const stored: StoredUser = {
      ...user,
      id: String(this.users.length + 1),
      role: 'USER',
      createdAt: new Date(),
    };
    this.users.push(stored);
    return stored;
  }
}

const input = { name: 'Asha', email: 'asha@example.com', password: 's3cret-password' };

describe('AuthService.register', () => {
  it('saves a hash of the password and returns the user without it', async () => {
    const users = new FakeUserRepository();

    const result = await new AuthService(users).register(input);

    await expect(bcrypt.compare(input.password, users.users[0].passwordHash)).resolves.toBe(true);
    expect(result).not.toHaveProperty('passwordHash');
    expect(result).not.toHaveProperty('password');
  });

  it('rejects an email that is already registered', async () => {
    const service = new AuthService(new FakeUserRepository());
    await service.register(input);

    await expect(service.register(input)).rejects.toBeInstanceOf(ConflictError);
  });
});
