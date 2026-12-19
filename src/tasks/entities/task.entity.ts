import { User } from '../../users/entities/user.entity.js';

export class Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;
  participants: TaskUser[];
  createdBy: TaskUser;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export enum TaskPriority {
  LOW = 'LOW',
  MID = 'MID',
  HIGH = 'HIGH',
}

export type TaskUser = Pick<User, 'id' | 'firstName' | 'lastName' | 'picture'>;
