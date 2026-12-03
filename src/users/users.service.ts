
import {
  Injectable,
  BadRequestException, ConflictException, NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) { }

  async create(createUserDto: CreateUserDto) {


    const email = createUserDto.email.trim().toLowerCase();


    const existingUser = await this.usersRepository.findOneBy({
      email: email,
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }


    const hashedPassword = await bcrypt.hash(
      createUserDto.password,
      12,
    );

    //Creates a User entity in memory
    const user = this.usersRepository.create({
      name: createUserDto.name,
      last_name: createUserDto.last_name,
      date_of_birth: createUserDto.date_of_birth,
      email: email,
      hashed_password: hashedPassword,
      user_role: 'user',
      user_verified_at: null,
      deleted_at: null,
      verification_key: null,
      reset_password_key: null,
    });

    // Saves the user to PostgreSQL
    const savedUser = await this.usersRepository.save(user);

    // Returns only safe user information
    return {
      id: savedUser.user_id,
      name: savedUser.name,
      last_name: savedUser.last_name,
      email: savedUser.email,
    };
  }

  findAll() {
    return this.usersRepository.find({
      select: {
        user_id: true,
        name: true,
        last_name: true,
        email: true,
        created_at: true,
      },
    });
  }


  async findOne(user_id: string) {
    const user = await this.usersRepository.findOne({
      where: { user_id },
      select: {
        user_id: true,
        name: true,
        last_name: true,
        email: true,
        date_of_birth: true,
        created_at: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }


  async logIn(email: string, password: string) {
    const user = await this.usersRepository.findOne({
      where: { email: email.trim().toLowerCase() },
      select: {
        user_id: true,
        name: true,
        last_name: true,
        email: true,
        date_of_birth: true,
        hashed_password: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(password, user.hashed_password);
    if (!isPasswordValid) {
      throw new ConflictException('Invalid password');
    }

    return {
      access_token: await this.jwtService.signAsync({ sub: user.user_id }),
      user: {
        id: user.user_id,
        name: user.name,
        last_name: user.last_name,
        email: user.email,
        date_of_birth: user.date_of_birth,
      },
    };
  }

  async update(user_id: string, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.findOneBy({ user_id });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const changes: Partial<User> = {};

    if (updateUserDto.name !== undefined) changes.name = updateUserDto.name;
    if (updateUserDto.last_name !== undefined) changes.last_name = updateUserDto.last_name;
    if (updateUserDto.date_of_birth !== undefined) changes.date_of_birth = updateUserDto.date_of_birth;

    if (updateUserDto.email !== undefined) {
      const email = updateUserDto.email.trim().toLowerCase();
      if (email !== user.email) {
        const existingUser = await this.usersRepository.findOneBy({ email });
        if (existingUser) {
          throw new ConflictException('Email already exists');
        }
        changes.email = email;
      }
    }

    if (updateUserDto.password) {
      changes.hashed_password = await bcrypt.hash(updateUserDto.password, 12);
    }

    if (Object.keys(changes).length > 0) {
      await this.usersRepository.update(user_id, changes);
    }
    return this.findOne(user_id);
  }

  async updatePassword(user_id: string, updatePasswordDto: UpdatePasswordDto) {
    const user = await this.usersRepository.findOne({
      where: { user_id },
      select: { user_id: true, hashed_password: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isCurrentValid = await bcrypt.compare(
      updatePasswordDto.current_password,
      user.hashed_password,
    );
    if (!isCurrentValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(updatePasswordDto.new_password, 12);
    await this.usersRepository.update(user_id, { hashed_password: hashedPassword });

    return { message: 'Password updated' };
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
