import { emailTakenError } from '../errors/domain-errors';
import { onDuplicateKey } from './duplicate-key';
import { UserModel } from '../models/user.model';
import { UserRole } from '../domain/constants';

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
}

export interface StoredUser extends NewUser {
  id: string;
  role: UserRole;
  createdAt: Date;
}

export interface UserRepository {
  findByEmail(email: string): Promise<StoredUser | null>;
  create(user: NewUser): Promise<StoredUser>;
}

const toStoredUser = (doc: InstanceType<typeof UserModel>): StoredUser => ({
  id: doc.id,
  name: doc.name,
  email: doc.email,
  passwordHash: doc.passwordHash,
  role: doc.role,
  createdAt: doc.createdAt,
});

export class MongoUserRepository implements UserRepository {
  async findByEmail(email: string) {
    const doc = await UserModel.findOne({ email });
    return doc ? toStoredUser(doc) : null;
  }

  async create(user: NewUser) {
    const insert = async () => toStoredUser(await UserModel.create(user));
    return onDuplicateKey(insert, emailTakenError);
  }

  /** Creates or overwrites the account with this email. Used only by the seed script. */
  async upsert({ email, ...account }: NewUser & { role: UserRole }) {
    await UserModel.updateOne({ email }, { $set: account }, { upsert: true, runValidators: true });
  }
}
