import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { AddParticipantsDto } from './dto/add-participants.dto.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateProgressDto } from './dto/update-progress.dto.js';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { Task } from './entities/task.entity.js';
import { TasksService } from './tasks.service.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() createTaskDto: CreateTaskDto): Promise<Task> {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  findAll(): Promise<Task[]> {
    return this.tasksService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<Task> {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ): Promise<Task> {
    return this.tasksService.update(id, updateTaskDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateTaskStatusDto,
  ): Promise<Task> {
    return this.tasksService.updateStatus(id, dto);
  }

  @Post(':id/participants')
  @HttpCode(200)
  addParticipants(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AddParticipantsDto,
  ): Promise<Task> {
    return this.tasksService.addParticipants(id, dto.participants);
  }

  @Patch(':id/progress')
  updateProgress(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateProgressDto,
  ): Promise<Task> {
    return this.tasksService.updateProgress(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<Task> {
    return this.tasksService.remove(id);
  }
}
