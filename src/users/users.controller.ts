import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, UseGuards, Req, Res, Query, Header, BadRequestException } from '@nestjs/common';
import type { Response } from 'express';
import { MailService } from '../mail/mail.service';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly mailService: MailService,
  ) { }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // Opened from the link in the verification email, so it answers with an HTML page
  @Get('verify-email')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'no-store')
  async verifyEmail(@Query('token') token: string | undefined, @Res({ passthrough: true }) res: Response) {
    try {
      if (!token) {
        throw new BadRequestException('Verification token is required');
      }
      const { message } = await this.usersService.verifyEmail(token);
      return this.mailService.renderVerificationResultPage(true, 'Email verified', message);
    } catch (error) {
      if (!(error instanceof BadRequestException)) throw error;
      res.status(400);
      return this.mailService.renderVerificationResultPage(
        false,
        'Verification failed',
        'This verification link is invalid or has expired. Log in to the app to request a new one.',
      );
    }
  }

  @Post('resend-verification')
  resendVerification(@Body() dto: ResendVerificationDto) {
    return this.usersService.resendVerification(dto.email);
  }

  @Post('login')
  logIn(@Body() loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;
    return this.usersService.logIn(email, password);
  }
  @UseGuards(AuthGuard)
  @Get('me')
  me(@Req() req: AuthenticatedRequest) {
    return this.usersService.findOne(req.user.id);
  }

  @UseGuards(AuthGuard)
  @Get()
  findAll() {
    return this.usersService.findAll();
  }


  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOne(id);
  }


  @UseGuards(AuthGuard)
  @Patch('me')
  updateMe(
    @Body() updateUserDto: UpdateUserDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.usersService.update(req.user.id, updateUserDto, req.user.id);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.usersService.update(id, updateUserDto, req.user.id);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    return this.usersService.remove(id, req.user.id);
  }
}
