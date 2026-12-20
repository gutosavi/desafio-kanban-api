import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from '../users/users.module.js';
import { TasksRepository } from './repositories/tasks.repository.js';
import { TasksRepositoryMongo } from './repositories/tasks.repository.mongo.js';
import { TaskDocument, TaskSchema } from './schemas/task.schema.js';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

@Module({
  imports: [
    UsersModule,
    MongooseModule.forFeature([
      { name: TaskDocument.name, schema: TaskSchema },
    ]),
  ],
  controllers: [TasksController],
  providers: [
    TasksService,
    { provide: TasksRepository, useClass: TasksRepositoryMongo },
  ],
})
export class TasksModule {}
