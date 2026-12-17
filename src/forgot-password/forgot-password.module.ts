import { Module } from '@nestjs/common';
import { ForgotPasswordService } from './forgot-password.service';
import { ForgotPasswordController } from './forgot-password.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { ResetPasswordRedirectController } from './reset-password-redirect.controller';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), MailModule],
  controllers: [ForgotPasswordController, ResetPasswordRedirectController],
  providers: [ForgotPasswordService],
})
export class ForgotPasswordModule { }
