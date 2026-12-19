import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';
import { TaskPriority, TaskStatus } from '../entities/task.entity.js';

@Schema({ timestamps: true })
export class TaskDocument {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ default: '', trim: true })
  description: string;

  @Prop({
    type: String,
    default: TaskStatus.TODO,
    enum: TaskStatus,
  })
  status: TaskStatus;

  @Prop({ type: String, required: true, enum: TaskPriority })
  priority: TaskPriority;

  @Prop({ default: 0, min: 0, max: 100 })
  progress: number;

  @Prop({
    type: [{ type: SchemaTypes.ObjectId, ref: 'UserDocument' }],
  })
  participants: Types.ObjectId[];

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: 'UserDocument',
    required: true,
    index: true,
  })
  createdBy: Types.ObjectId;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const TaskSchema = SchemaFactory.createForClass(TaskDocument);
