import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { UserRole } from '../users/user-role.enum';
import { AuthGuard } from './auth.guard';
import { ROLES_KEY, RolesGuard } from './roles.guard';

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

// Requires a valid JWT and an admin account.
export const AdminOnly = () =>
  applyDecorators(UseGuards(AuthGuard, RolesGuard), Roles(UserRole.ADMIN));
