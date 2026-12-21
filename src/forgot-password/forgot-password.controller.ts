import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ForgotPasswordService } from './forgot-password.service';
import { RequestPasswordResetDto } from './dto/request-password-reset.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller('forgot-password')
export class ForgotPasswordController {
  constructor(private readonly forgotPasswordService: ForgotPasswordService) { }

  @Post()
  @HttpCode(200)
  requestReset(@Body() dto: RequestPasswordResetDto) {
    return this.forgotPasswordService.requestReset(dto.email);
  }

  @Post('reset')
  @HttpCode(200)
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.forgotPasswordService.resetPassword(dto.token, dto.new_password);
  }
}
