import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

// Every field of CreateUserDto becomes optional, keeping its validators.
// Passwords are changed through PATCH /users/me/password, which verifies the current one.
export class UpdateUserDto extends PartialType(OmitType(CreateUserDto, ['password'] as const)) { }
