import { User } from '../entities/user.entity.js';
export abstract class UsersRepository {
  abstract create(user: CreateUserData): Promise<User>;
  abstract update(user: User): Promise<User | null>;
  abstract findOne(userId: string): Promise<User | null>;
  abstract findAll(): Promise<User[]>;
  abstract findManyByIds(userIds: string[]): Promise<User[]>;
}

export type CreateUserData = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;
