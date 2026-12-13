import bcrypt from 'bcrypt';
import { loadSeedConfig } from '../../src/config/env';
import { EVENT_CATEGORIES } from '../../src/domain/constants';
import { EventModel } from '../../src/models/event.model';
import { UserModel } from '../../src/models/user.model';
import { seedDatabase } from '../../src/seed/seed-database';

const env = {
  ADMIN_NAME: 'Admin',
  ADMIN_EMAIL: 'admin@example.com',
  ADMIN_PASSWORD: 'admin-password',
  DEMO_USER_NAME: 'Demo User',
  DEMO_USER_EMAIL: 'user@example.com',
  DEMO_USER_PASSWORD: 'demo-password',
};

const seed = () => seedDatabase(loadSeedConfig(env));
const account = (email: string) => UserModel.findOne({ email }).orFail();

describe('seedDatabase', () => {
  it('creates an admin and a normal user with the passwords from the environment', async () => {
    await seed();

    const admin = await account('admin@example.com');
    const user = await account('user@example.com');
    expect(admin.role).toBe('ADMIN');
    expect(user.role).toBe('USER');
    await expect(bcrypt.compare('admin-password', admin.passwordHash)).resolves.toBe(true);
    await expect(bcrypt.compare('demo-password', user.passwordHash)).resolves.toBe(true);
    await expect(UserModel.countDocuments()).resolves.toBe(2);
  });

  it('creates 12 future events, three in each category', async () => {
    await seed();

    const events = await EventModel.find();
    expect(events).toHaveLength(12);
    for (const category of EVENT_CATEGORIES) {
      expect(events.filter((event) => event.category === category)).toHaveLength(3);
    }
    expect(events.every((event) => event.dateTime > new Date())).toBe(true);
  });

  it('includes a couple of nearly full events and exactly one sold out', async () => {
    await seed();

    const seats = (await EventModel.find()).map((event) => event.seatsAvailable);
    expect(seats.filter((left) => left > 0 && left <= 5).length).toBeGreaterThanOrEqual(2);
    expect(seats.filter((left) => left === 0)).toHaveLength(1);
  });

  it('can be run again without duplicates and without restoring booked seats', async () => {
    await seed();
    const first = await EventModel.findOneAndUpdate(
      { seatsAvailable: { $gt: 5 } },
      { $inc: { seatsAvailable: -2 } },
      { new: true },
    ).orFail();

    await seed();

    await expect(EventModel.countDocuments()).resolves.toBe(12);
    await expect(UserModel.countDocuments()).resolves.toBe(2);
    await expect(EventModel.findById(first.id)).resolves.toMatchObject({
      seatsAvailable: first.seatsAvailable,
    });
  });

  it('takes over the admin email if someone registered it first', async () => {
    await UserModel.create({ name: 'Squatter', email: 'admin@example.com', passwordHash: 'x' });

    await seed();

    const admin = await account('admin@example.com');
    expect(admin.role).toBe('ADMIN');
    await expect(bcrypt.compare('admin-password', admin.passwordHash)).resolves.toBe(true);
  });

  it.each(['ADMIN_EMAIL', 'ADMIN_PASSWORD', 'DEMO_USER_EMAIL', 'DEMO_USER_PASSWORD'])(
    'refuses to run without %s',
    (name) => {
      expect(() => loadSeedConfig({ ...env, [name]: '' })).toThrow(name);
    },
  );

  it('refuses a password shorter than registration would allow', () => {
    expect(() => loadSeedConfig({ ...env, ADMIN_PASSWORD: 'short' })).toThrow('ADMIN_PASSWORD');
  });
});
