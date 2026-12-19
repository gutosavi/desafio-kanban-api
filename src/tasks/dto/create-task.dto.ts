import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../helpers/helper-trim.js';
import { TaskPriority } from '../entities/task.entity.js';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Trim()
  title: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  @Trim()
  description?: string;

  @IsEnum(TaskPriority)
  priority: TaskPriority;

  @IsMongoId()
  @IsNotEmpty()
  createdBy: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsArray()
  @IsMongoId({ each: true })
  @ArrayUnique()
  @ArrayNotEmpty()
  participants: string[];
}
