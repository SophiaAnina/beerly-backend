import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

// Every field of CreateUserDto becomes optional, keeping its validators
export class UpdateUserDto extends PartialType(CreateUserDto) { }
