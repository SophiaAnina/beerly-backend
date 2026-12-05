import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/user-role.enum';
import type { AuthenticatedRequest } from './auth.guard';

export const ROLES_KEY = 'roles';

// Must run after AuthGuard, which sets request.user.
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles?.length) return true;

    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!user?.id) throw new ForbiddenException();

    // The role is read from the database (not the JWT) so demotions take effect immediately.
    const dbUser = await this.usersRepository.findOne({
      where: { user_id: user.id },
      select: { user_id: true, user_role: true, deleted_at: true },
    });

    if (!dbUser || dbUser.deleted_at || !requiredRoles.includes(dbUser.user_role)) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}
