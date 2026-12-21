import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserDocument } from '../../users/schemas/user.schema.js';
import { Task, TaskUser } from '../entities/task.entity.js';
import { TaskDocument } from '../schemas/task.schema.js';
import {
  CreateTaskData,
  TasksRepository,
  UpdateTaskData,
} from './tasks.repository.js';

type PopulatedUser = Pick<
  UserDocument,
  'firstName' | 'lastName' | 'picture'
> & {
  _id: Types.ObjectId;
};

type PopulatedTask = Omit<TaskDocument, 'createdBy' | 'participants'> & {
  _id: Types.ObjectId;
  createdBy: PopulatedUser;
  participants: PopulatedUser[];
};

export class TasksRepositoryMongo extends TasksRepository {
  constructor(
    @InjectModel(TaskDocument.name)
    private readonly taskModel: Model<TaskDocument>,
  ) {
    super();
  }

  async create(task: CreateTaskData): Promise<Task> {
    const created = await this.taskModel.create(task);

    const populated = await created.populate<{
      createdBy: PopulatedUser;
      participants: PopulatedUser[];
    }>([
      { path: 'createdBy', select: 'firstName lastName picture' },
      { path: 'participants', select: 'firstName lastName picture' },
    ]);

    const populatedTask: PopulatedTask = {
      ...created.toObject(),
      createdBy: populated.createdBy,
      participants: populated.participants,
    };

    return this.toDomain(populatedTask);
  }

  async findAll(): Promise<Task[]> {
    const docs = await this.taskModel
      .find()
      .populate('createdBy', 'firstName lastName picture')
      .populate('participants', 'firstName lastName picture')
      .lean<PopulatedTask[]>();

    return docs.map((doc) => this.toDomain(doc));
  }

  async findOne(id: string): Promise<Task | null> {
    if (!id || !Types.ObjectId.isValid(id)) return null;

    const doc = await this.taskModel
      .findById(id)
      .populate('createdBy', 'firstName lastName picture')
      .populate('participants', 'firstName lastName picture')
      .lean<PopulatedTask>();

    return doc ? this.toDomain(doc) : null;
  }

  async update(id: string, task: UpdateTaskData): Promise<Task | null> {
    if (!id || !Types.ObjectId.isValid(id)) return null;

    const updatedDoc = await this.taskModel
      .findByIdAndUpdate(id, task, {
        returnDocument: 'after',
        runValidators: true,
      })
      .populate('createdBy', 'firstName lastName picture')
      .populate('participants', 'firstName lastName picture')
      .lean<PopulatedTask>();

    return updatedDoc ? this.toDomain(updatedDoc) : null;
  }

  async addParticipants(
    id: string,
    participants: string[],
  ): Promise<Task | null> {
    if (!id || !Types.ObjectId.isValid(id)) return null;

    const updatedDoc = await this.taskModel
      .findByIdAndUpdate(
        id,
        {
          $addToSet: {
            participants: { $each: participants },
          },
        },
        { returnDocument: 'after', runValidators: true },
      )
      .populate('createdBy', 'firstName lastName picture')
      .populate('participants', 'firstName lastName picture')
      .lean<PopulatedTask>();

    return updatedDoc ? this.toDomain(updatedDoc) : null;
  }

  async delete(id: string): Promise<Task | null> {
    if (!id || !Types.ObjectId.isValid(id)) return null;

    const result = await this.taskModel
      .findByIdAndDelete(id)
      .lean<PopulatedTask>();

    return result ? this.toDomain(result) : null;
  }

  private toTaskUser(user: PopulatedUser): TaskUser {
    return {
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      picture: user.picture,
    };
  }

  private toDomain(doc: PopulatedTask): Task {
    return {
      id: doc._id.toString(),
      title: doc.title,
      description: doc.description,
      status: doc.status,
      priority: doc.priority,
      progress: doc.progress,
      createdBy: this.toTaskUser(doc.createdBy),
      participants: doc.participants.map((user) => this.toTaskUser(user)),
      startDate: doc.startDate,
      endDate: doc.endDate,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
