import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { Task } from './entities/task.entity.js';
import {
  TasksRepository,
  UpdateTaskData,
} from './repositories/tasks.repository.js';

@Injectable()
export class TasksService {
  constructor(
    private readonly tasksRepository: TasksRepository,
    private readonly usersService: UsersService,
  ) {}

  async create(dto: CreateTaskDto): Promise<Task> {
    const {
      title,
      description,
      priority,
      startDate,
      endDate,
      createdBy,
      participants,
    } = dto;

    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    await this.usersService.findOne(createdBy);

    await Promise.all(
      participants.map((participantId) =>
        this.usersService.findOne(participantId),
      ),
    );

    return this.tasksRepository.create({
      title,
      description: description || '',
      priority,
      startDate: startDateObj,
      endDate: endDateObj,
      createdBy,
      participants,
    });
  }

  async findAll(): Promise<Task[]> {
    return this.tasksRepository.findAll();
  }

  async findOne(id: string): Promise<Task | null> {
    const task = await this.tasksRepository.findOne(id);

    if (!task) throw new NotFoundException(`Task with ID ${id} not found`);

    return task;
  }

  async update(id: string, dto: UpdateTaskDto): Promise<Task | null> {
    const task = await this.tasksRepository.findOne(id);
    if (!task) throw new NotFoundException(`Task with ID ${id} not found`);

    const { startDate, endDate, ...rest } = dto;

    const data: UpdateTaskData = {
      ...rest,
      ...(startDate && { startDate: new Date(startDate) }),
      ...(endDate && { endDate: new Date(endDate) }),
    };

    return this.tasksRepository.update(id, data);
  }

  async updateStatus(
    id: string,
    dto: UpdateTaskStatusDto,
  ): Promise<Task | null> {
    return this.tasksRepository.update(id, {
      status: dto.status,
    });
  }

  async addParticipants(
    id: string,
    participants: string[],
  ): Promise<Task | null> {
    await this.findOne(id);

    const uniqueParticipants = [...new Set(participants)];

    await Promise.all(
      uniqueParticipants.map((participantsId) =>
        this.usersService.findOne(participantsId),
      ),
    );

    return this.tasksRepository.addParticipants(id, uniqueParticipants);
  }

  async remove(id: string): Promise<boolean | null> {
    const task = await this.tasksRepository.findOne(id);
    if (!task) throw new NotFoundException(`Task with ID ${id} not found`);

    return this.tasksRepository.delete(id);
  }
}
