import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) { }

    async create(data: Partial<User>): Promise<User> {
        const user = this.userRepository.create(data);
        return this.userRepository.save(user);
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { email }, select: ['id', 'email', 'password', 'role', 'isEmailVerified', 'isActive', 'name'] });
    }

    async findOne(id: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { id } });
    }

    async update(id: string, data: Partial<User>): Promise<User> {
        await this.userRepository.update(id, data);
        const user = await this.findOne(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    }
}
