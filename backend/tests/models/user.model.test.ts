import { UserModel } from '../../src/models/user.model';

const validUser = { name: 'Asha', email: 'asha@example.com', passwordHash: 'hashed' };

describe('User model', () => {
  it('defaults the role to USER and sets createdAt', async () => {
    const user = await UserModel.create(validUser);

    expect(user.role).toBe('USER');
    expect(user.createdAt).toBeInstanceOf(Date);
  });

  it('rejects a role other than USER or ADMIN', async () => {
    await expect(UserModel.create({ ...validUser, role: 'OWNER' })).rejects.toThrow();
  });

  it('rejects a second user with the same email (unique index is built)', async () => {
    await UserModel.create(validUser);

    await expect(UserModel.create({ ...validUser, name: 'Other' })).rejects.toMatchObject({
      code: 11000,
    });
  });
});
