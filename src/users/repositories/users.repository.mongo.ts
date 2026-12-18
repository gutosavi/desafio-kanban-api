import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../entities/user.entity.js';
import { UserDocument } from '../schemas/user.schema.js';
import { UsersRepository } from './users.repository.js';

export class UsersRepositoryMongo extends UsersRepository {
  constructor(
    @InjectModel(UserDocument.name)
    private readonly userModel: Model<UserDocument>,
  ) {
    super();
  }

  create(user: User): Promise<User> {
    throw new Error('Method not implemented.');
  }

  update(userId: string, user: User): Promise<User | null> {
    throw new Error('Method not implemented.');
  }

  findOne(userId: string): Promise<User | null> {
    throw new Error('Method not implemented.');
  }

  findAll(): Promise<User[]> {
    throw new Error('Method not implemented.');
  }
}
