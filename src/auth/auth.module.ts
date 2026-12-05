import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';
import { AdminSeeder } from './admin.seeder';

// Global so any controller can use AuthGuard / RolesGuard without importing JwtModule itself.
@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '30d' },
      }),
    }),
  ],
  providers: [AuthGuard, RolesGuard, AdminSeeder],
  exports: [JwtModule, TypeOrmModule, AuthGuard, RolesGuard],
})
export class AuthModule { }
