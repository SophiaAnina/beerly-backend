import {
  Injectable,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '../user_role_enum';

@Injectable()
  export class UsersService {
    constructor(
      @InjectModel(User.name)
      private readonly userModel: Model<User>,
      private readonly jwtService: JwtService,
    ) { }

    async create(createUserDto: CreateUserDto) {


      const email = createUserDto.email.trim().toLowerCase();


      const existingUser = await this.userModel.findOne({ email });

      if (existingUser) {
        throw new ConflictException('Email already exists');
      }


      const hashedPassword = await bcrypt.hash(
        createUserDto.password,
        12,
      );

      const savedUser = await this.userModel.create({
        name: createUserDto.name,
        last_name: createUserDto.last_name,
        date_of_birth: createUserDto.date_of_birth,
        email: email,
        hashed_password: hashedPassword,
        user_role: UserRole.USER,
        user_verified_at: null,
        deleted_at: null,
        verification_key: null,
        reset_password_key: null,
      });

      // Returns only safe user information
      return {
        id: savedUser.user_id,
        name: savedUser.name,
        last_name: savedUser.last_name,
        email: savedUser.email,
      };
    }

    findAll() {
      return this.userModel
        .find({ deleted_at: null })
        .select('user_id name last_name email created_at');
    }


    async findOne(user_id: string) {
      const user = await this.userModel
        .findOne({ user_id, deleted_at: null })
        .select('user_id name last_name email date_of_birth created_at');

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return user;
    }


    async logIn(email: string, password: string) {
      const user = await this.userModel
        .findOne({ email: email.trim().toLowerCase(), deleted_at: null })
        .select('user_id name last_name email date_of_birth user_role hashed_password');

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const isPasswordValid = await bcrypt.compare(password, user.hashed_password);
      if (!isPasswordValid) {
        throw new ConflictException('Invalid password');
      }

      return {
        access_token: await this.jwtService.signAsync({ sub: user.user_id, role: user.user_role }),
        user: {
          id: user.user_id,
          name: user.name,
          last_name: user.last_name,
          email: user.email,
          date_of_birth: user.date_of_birth,
        },
      };
    }

    async update(id: string, updateUserDto: UpdateUserDto, actorId: string) {
      if (id !== actorId) {
        throw new ForbiddenException('You can only update your own profile');
      }

      const user = await this.userModel.findOne({ user_id: id, deleted_at: null });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (updateUserDto.email !== undefined) {
        const email = updateUserDto.email.trim().toLowerCase();
        const existingUser = await this.userModel.findOne({ email });
        if (existingUser && existingUser.user_id !== id) {
          throw new ConflictException('Email already exists');
        }
        user.email = email;
      }
      if (updateUserDto.name !== undefined) user.name = updateUserDto.name;
      if (updateUserDto.last_name !== undefined) {
        user.last_name = updateUserDto.last_name;
      }
      if (updateUserDto.date_of_birth !== undefined) {
        user.date_of_birth = updateUserDto.date_of_birth;
      }

      await user.save();
      return this.findOne(id);
    }

    async remove(id: string, actorId: string) {
      if (id !== actorId) {
        throw new ForbiddenException('You can only delete your own profile');
      }

      const user = await this.userModel.findOne({ user_id: id, deleted_at: null });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      user.deleted_at = new Date();
      await user.save();
      return { deleted: true, user_id: id };
    }
  }
