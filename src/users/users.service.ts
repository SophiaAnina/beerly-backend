
import {
  Injectable,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { IsNull, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserRole } from '../user_role_enum';
import { MailService } from '../mail/mail.service';
import { createHash } from 'crypto';




@Injectable()
  export class UsersService {
    constructor(
      @InjectRepository(User)
      private readonly usersRepository: Repository<User>,
      private readonly jwtService: JwtService,
      private readonly configService: ConfigService,
      private readonly mailService: MailService,
    ) { }

    private readonly logger = new Logger(UsersService.name);

    // Derived secret so a verification token can never be used as an access token
    private get verificationSecret(): string {
      return `${this.configService.getOrThrow<string>('JWT_SECRET')}:email-verification`;
    }

    private hashToken(token: string): string {
      return createHash('sha256').update(token).digest('hex');
    }

    // Creates a single-use verification token (only its hash is stored) and emails the link
    private async sendVerificationLink(user: User): Promise<boolean> {
      const token = await this.jwtService.signAsync(
        { sub: user.user_id, purpose: 'email-verification' },
        { secret: this.verificationSecret, expiresIn: '24h' },
      );
      user.verification_key = this.hashToken(token);
      await this.usersRepository.save(user);

      try {
        await this.mailService.sendVerificationEmail(user.email, user.name, token);
        return true;
      } catch (error) {
        this.logger.error(`Failed to send verification email to user ${user.user_id}`, error instanceof Error ? error.stack : String(error));
        return false;
      }
    }

    async verifyEmail(token: string) {
      let payload: { sub: string; purpose?: string };
      try {
        payload = await this.jwtService.verifyAsync(token, { secret: this.verificationSecret });
      } catch {
        throw new BadRequestException('Invalid or expired verification token');
      }

      const user = await this.usersRepository.findOneBy({
        user_id: payload.sub,
        deleted_at: IsNull(),
      });

      if (!user || payload.purpose !== 'email-verification') {
        throw new BadRequestException('Invalid or expired verification token');
      }

      if (user.user_verified_at) {
        return { message: 'Email already verified' };
      }

      if (user.verification_key !== this.hashToken(token)) {
        throw new BadRequestException('Invalid or expired verification token');
      }

      user.user_verified_at = new Date();
      user.verification_key = null;
      await this.usersRepository.save(user);

      return { message: 'Email verified successfully. You can now log in.' };
    }

    async resendVerification(rawEmail: string) {
      const user = await this.usersRepository.findOneBy({
        email: rawEmail.trim().toLowerCase(),
        deleted_at: IsNull(),
      });

      // Same response whether or not the account exists, to avoid email enumeration
      if (user && !user.user_verified_at) {
        await this.sendVerificationLink(user);
      }
      return { message: 'If the account exists and is unverified, a new verification link was sent' };
    }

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
        user_role: UserRole.USER,
        user_verified_at: null,
        deleted_at: null,
        verification_key: null,
        reset_password_key: null,
      });

      // Saves the user to PostgreSQL
      const savedUser = await this.usersRepository.save(user);

      const emailSent = await this.sendVerificationLink(savedUser);

      // Returns only safe user information
      return {
        id: savedUser.user_id,
        name: savedUser.name,
        last_name: savedUser.last_name,
        email: savedUser.email,
        message: emailSent
          ? 'Please check your email for the verification link'
          : 'Account created, but the verification email could not be sent. Please request a new verification link.',
      };
    }

  
    findAll() {
      return this.usersRepository.find({
      where: { deleted_at: IsNull() },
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
        where: { user_id, deleted_at: IsNull() },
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
        where: { email: email.trim().toLowerCase(), deleted_at: IsNull() },
        select: {
          user_id: true,
          name: true,
          last_name: true,
          email: true,
          user_role: true,
          hashed_password: true,
          user_verified_at: true,
        },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const isPasswordValid = await bcrypt.compare(password, user.hashed_password);
      if (!isPasswordValid) {
        throw new ConflictException('Invalid password');
      }

      if (!user.user_verified_at) {
        throw new ForbiddenException('Email not verified. Please verify your email before logging in.');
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

      const user = await this.usersRepository.findOneBy({
        user_id: id,
        deleted_at: IsNull(),
      });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (updateUserDto.email !== undefined) {
        const email = updateUserDto.email.trim().toLowerCase();
        const existingUser = await this.usersRepository.findOneBy({ email });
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

      await this.usersRepository.save(user);
      return this.findOne(id);
    }

    async remove(id: string, actorId: string) {
      if (id !== actorId) {
        throw new ForbiddenException('You can only delete your own profile');
      }

      const user = await this.usersRepository.findOneBy({
        user_id: id,
        deleted_at: IsNull(),
      });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      user.deleted_at = new Date();
      await this.usersRepository.save(user);
      return { deleted: true, user_id: id };
    }
  }
