import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.entity.js';
import { UsersRepository } from './repositories/users.repository.js';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const newUser = {
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      email: createUserDto.email,
      jobPosition: createUserDto.jobPosition,
      picture: createUserDto.picture,
    };

    return await this.usersRepository.create(newUser);
  }

  async findAll(): Promise<User[]> {
    return await this.usersRepository.findAll();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne(id);

    if (!user) throw new NotFoundException('User not found.');

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.usersRepository.findOne(id);

    if (!user) throw new NotFoundException('User not found.');

    const updatedUser: User = {
      ...user,
      ...updateUserDto,
      id,
    };

    const updated = await this.usersRepository.update(updatedUser);
    if (!updated) throw new NotFoundException('User not found.');

    return updated;
  }

  async assertUsersExist(ids: string[]): Promise<void> {
    const uniqueIds = [...new Set(ids)];
    const users = await this.usersRepository.findManyByIds(uniqueIds);

    const foundIds = new Set(users.map((user) => user.id));
    const missingIds = uniqueIds.filter((id) => !foundIds.has(id));

    if (missingIds.length > 0) {
      throw new NotFoundException(
        `Users not found for IDs: ${missingIds.join(', ')}`,
      );
    }
  }
}
