import bcrypt from 'bcrypt';
import { SeedAccount, SeedConfig } from '../config/env';
import { UserRole } from '../domain/constants';
import { MongoEventRepository } from '../repositories/event.repository';
import { MongoUserRepository } from '../repositories/user.repository';
import { sampleEvents } from './sample-events';

const users = new MongoUserRepository();
const events = new MongoEventRepository();

async function saveAccount({ name, email, password }: SeedAccount, role: UserRole) {
  const passwordHash = await bcrypt.hash(password, 10);
  await users.upsert({ name, email, passwordHash, role });
}

/** Safe to run again: accounts follow the environment, and booked seats are left alone. */
export async function seedDatabase({ admin, demoUser }: SeedConfig, now = new Date()) {
  await saveAccount(admin, 'ADMIN');
  await saveAccount(demoUser, 'USER');
  for (const event of sampleEvents(now)) await events.upsertByCode(event);
}
