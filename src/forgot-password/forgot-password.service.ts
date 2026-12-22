import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { createHash } from 'crypto';
import { User } from '../users/entities/user.entity';
import { MailService } from '../mail/mail.service';

const RESET_PURPOSE = 'password-reset';
const INVALID_TOKEN_MESSAGE = 'Invalid or expired reset token';

@Injectable()
export class ForgotPasswordService {
  private readonly logger = new Logger(ForgotPasswordService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
  ) { }

  // Derived secret so a reset token can never be used as an access token
  private get resetSecret(): string {
    return `${this.configService.getOrThrow<string>('JWT_SECRET')}:${RESET_PURPOSE}`;
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  async requestReset(rawEmail: string) {
    const user = await this.usersRepository.findOneBy({
      email: rawEmail.trim().toLowerCase(),
      deleted_at: IsNull(),
    });

    if (user) {
      const token = await this.jwtService.signAsync(
        { sub: user.user_id, purpose: RESET_PURPOSE },
        { secret: this.resetSecret, expiresIn: '1h' },
      );
      // Only the hash is stored, and a new request replaces any previous token
      user.reset_password_key = this.hashToken(token);
      await this.usersRepository.save(user);

      try {
        await this.mailService.sendPasswordResetEmail(user.email, user.name, token);
      } catch (error) {
        this.logger.error(
          `Failed to send password reset email to user ${user.user_id}`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }

    // Same response whether or not the account exists, to avoid email enumeration
    return { message: 'If the account exists, a password reset link was sent' };
  }

  async verifyResetToken(token: string): Promise<{ sub: string; purpose?: string }> {
    try {
      return await this.jwtService.verifyAsync(token, { secret: this.resetSecret });
    } catch {
      throw new BadRequestException(INVALID_TOKEN_MESSAGE);
    }
  }

  async resetPassword(token: string, newPassword: string) {
    const payload = await this.verifyResetToken(token);

    const user = await this.usersRepository.findOneBy({
      user_id: payload.sub,
      deleted_at: IsNull(),
    });

    if (
      !user ||
      payload.purpose !== RESET_PURPOSE ||
      user.reset_password_key !== this.hashToken(token)
    ) {
      throw new BadRequestException(INVALID_TOKEN_MESSAGE);
    }

    user.hashed_password = await bcrypt.hash(newPassword, 12);
    user.reset_password_key = null;
    await this.usersRepository.save(user);

    return { message: 'Password has been reset. You can now log in.' };
  }
}
