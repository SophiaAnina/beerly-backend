import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

// Every field except password becomes optional (passwords change via updatePassword)
export class UpdateUserDto extends PartialType(OmitType(CreateUserDto, ['password'] as const)) { }
