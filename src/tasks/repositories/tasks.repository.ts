import { Task, TaskPriority, TaskStatus } from '../entities/task.entity.js';

export abstract class TasksRepository {
  abstract create(task: CreateTaskData): Promise<Task>;
  abstract findAll(): Promise<Task[]>;
  abstract findOne(id: string): Promise<Task | null>;
  abstract update(id: string, task: UpdateTaskData): Promise<Task | null>;
  abstract delete(id: string): Promise<boolean | null>;
  abstract addParticipants(
    id: string,
    participants: string[],
  ): Promise<Task | null>;
}

export type CreateTaskData = Omit<
  Task,
  | 'id'
  | 'status'
  | 'progress'
  | 'createdBy'
  | 'participants'
  | 'createdAt'
  | 'updatedAt'
> & {
  createdBy: string;
  participants: string[];
};

export type UpdateTaskData = Partial<{
  title: string;
  description: string;
  priority: TaskPriority;
  startDate: Date;
  endDate: Date;
  status: TaskStatus;
  progress: number;
}>;
