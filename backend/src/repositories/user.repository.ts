import { ConflictError } from '../errors/app-error';
import { onDuplicateKey } from './duplicate-key';
import { UserModel, UserRole } from '../models/user.model';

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

export const emailTakenError = () =>
  new ConflictError('An account with this email already exists', 'EMAIL_TAKEN');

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
}
