import { applyDecorators, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorator';
import { UserRole } from '../user_role_enum';

export function AdminOnly() {
  return applyDecorators(
    UseGuards(AuthGuard, RolesGuard),
    Roles(UserRole.ADMIN),
  );
}
