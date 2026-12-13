import bcrypt from 'bcrypt';
import { ConflictError, UnauthorizedError } from '../../src/errors/app-error';
import { NewUser, StoredUser, UserRepository } from '../../src/repositories/user.repository';
import { AuthService } from '../../src/services/auth.service';
import { TokenService } from '../../src/services/token.service';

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

const tokens = new TokenService({ secret: 'unit-secret', expiresIn: '1h' });
const newService = (users = new FakeUserRepository()) => new AuthService(users, tokens);

describe('AuthService.register', () => {
  it('saves a hash of the password and returns the user without it', async () => {
    const users = new FakeUserRepository();

    const result = await newService(users).register(input);

    await expect(bcrypt.compare(input.password, users.users[0].passwordHash)).resolves.toBe(true);
    expect(result).not.toHaveProperty('passwordHash');
    expect(result).not.toHaveProperty('password');
  });

  it('rejects an email that is already registered', async () => {
    const service = newService();
    await service.register(input);

    await expect(service.register(input)).rejects.toBeInstanceOf(ConflictError);
  });
});

describe('AuthService.login', () => {
  it('returns a verifiable token for correct credentials', async () => {
    const service = newService();
    await service.register(input);

    const { token, user } = await service.login(input);

    expect(tokens.verify(token)).toEqual({ id: user.id, role: 'USER' });
  });

  it('rejects a wrong password', async () => {
    const service = newService();
    await service.register(input);

    await expect(service.login({ ...input, password: 'wrong-password' })).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });

  it('still compares a password for an unknown email, so timing does not reveal it', async () => {
    const compare = jest.spyOn(bcrypt, 'compare');

    await expect(newService().login(input)).rejects.toBeInstanceOf(UnauthorizedError);

    expect(compare).toHaveBeenCalledTimes(1);
    compare.mockRestore();
  });
});
