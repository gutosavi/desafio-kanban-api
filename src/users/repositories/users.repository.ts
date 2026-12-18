import { User } from '../entities/user.entity.js';

export abstract class UsersRepository {
  abstract create(user: User): Promise<User>;
  abstract update(userId: string, user: User): Promise<User | null>;
  abstract findOne(userId: string): Promise<User | null>;
  abstract findAll(): Promise<User[]>;
}
