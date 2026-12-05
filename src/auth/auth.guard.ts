import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { IsNull, Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../user_role_enum';

export interface AuthenticatedRequest extends Request {
  user: { id: string; role: UserRole };
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException();
    }

    let payload: { sub: string };
    try {
      payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
    } catch {
      throw new UnauthorizedException();
    }

    if (!payload.sub) {
      throw new UnauthorizedException();
    }

    const user = await this.usersRepository.findOne({
      where: { user_id: payload.sub, deleted_at: IsNull() },
      select: { user_id: true, user_role: true },
    });
    if (!user || !Object.values(UserRole).includes(user.user_role)) {
      throw new UnauthorizedException();
    }

    request.user = { id: user.user_id, role: user.user_role };
    return true;
  }
}
