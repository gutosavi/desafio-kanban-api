import { ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../entities/user.entity.js';
import { UserDocument } from '../schemas/user.schema.js';
import { CreateUserData, UsersRepository } from './users.repository.js';

type UserDocumentObject = UserDocument & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export class UsersRepositoryMongo extends UsersRepository {
  constructor(
    @InjectModel(UserDocument.name)
    private readonly userModel: Model<UserDocument>,
  ) {
    super();
  }

  async create(user: CreateUserData): Promise<User> {
    try {
      const doc = await this.userModel.create(user);
      return this.toDomain(doc.toObject());
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException('Email already in use.');
      }

      throw error;
    }
  }

  async update(user: User): Promise<User | null> {
    const { id, ...data } = user;

    const doc = await this.userModel
      .findByIdAndUpdate(
        id,
        { $set: data },
        { returnDocument: 'after', runValidators: true },
      )
      .lean();

    return doc ? this.toDomain(doc) : null;
  }

  async findOne(userId: string): Promise<User | null> {
    if (!Types.ObjectId.isValid(userId)) return null;

    const doc = await this.userModel.findById(userId).lean();

    return doc ? this.toDomain(doc) : null;
  }

  async findAll(): Promise<User[]> {
    const docs = await this.userModel.find().lean();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findManyByIds(userIds: string[]): Promise<User[]> {
    const docs = await this.userModel.find({ _id: { $in: userIds } });
    return docs.map((doc) => this.toDomain(doc));
  }

  private toDomain(doc: UserDocumentObject): User {
    return {
      id: doc._id.toString(),
      firstName: doc.firstName,
      lastName: doc.lastName,
      email: doc.email,
      jobPosition: doc.jobPosition,
      picture: doc.picture,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
