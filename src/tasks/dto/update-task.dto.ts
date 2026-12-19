import { OmitType } from '@nestjs/mapped-types';
import { CreateTaskDto } from './create-task.dto.js';

export class UpdateTaskDto extends OmitType(CreateTaskDto, [
  'participants',
  'createdBy',
]) {}
