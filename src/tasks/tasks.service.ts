import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateProgressDto } from './dto/update-progress.dto.js';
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

    this.assertValidDateRange(startDateObj, endDateObj);

    await this.usersService.findOne(createdBy);

    const participantsIds = participants ?? [];
    await Promise.all(
      participantsIds.map((participantId) =>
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
      participants: participantsIds,
    });
  }

  async findAll(): Promise<Task[]> {
    return this.tasksRepository.findAll();
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.tasksRepository.findOne(id);

    if (!task) throw new NotFoundException(`Task with ID ${id} not found`);

    return task;
  }

  async update(id: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);

    const { startDate, endDate, ...rest } = dto;

    const data: UpdateTaskData = {
      ...rest,
      ...(startDate && { startDate: new Date(startDate) }),
      ...(endDate && { endDate: new Date(endDate) }),
    };

    this.assertValidDateRange(
      data.startDate ?? task.startDate,
      data.endDate ?? task.endDate,
    );

    const updated = await this.tasksRepository.update(id, data);
    if (!updated) throw new NotFoundException(`Task with ID ${id} not found`);

    return updated;
  }

  async updateStatus(id: string, dto: UpdateTaskStatusDto): Promise<Task> {
    const task = await this.tasksRepository.update(id, {
      status: dto.status,
    });

    if (!task) throw new NotFoundException(`Task with ID ${id} not found`);

    return task;
  }

  async addParticipants(id: string, participants: string[]): Promise<Task> {
    await this.findOne(id);

    await Promise.all(
      participants.map((participantsId) =>
        this.usersService.findOne(participantsId),
      ),
    );

    const updated = await this.tasksRepository.addParticipants(
      id,
      participants,
    );
    if (!updated) throw new NotFoundException(`Task with ID ${id} not found`);

    return updated;
  }

  async updateProgress(id: string, dto: UpdateProgressDto): Promise<Task> {
    const task = await this.tasksRepository.update(id, {
      progress: dto.progress,
    });

    if (!task) throw new NotFoundException(`Task with ID ${id} not found`);

    return task;
  }

  async remove(id: string): Promise<Task> {
    const deleted = await this.tasksRepository.delete(id);
    if (!deleted) throw new NotFoundException(`Task with ID ${id} not found`);

    return deleted;
  }

  private assertValidDateRange(startDate: Date, endDate: Date): void {
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()))
      throw new BadRequestException('Invalid Date');

    if (endDate <= startDate)
      throw new BadRequestException('endDate must be later than startDate');
  }
}
