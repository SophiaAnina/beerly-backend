import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateBarDto } from './create-bar.dto';
import { IsArray, IsUUID } from 'class-validator';

export class UpdateBarDto extends PartialType(OmitType(CreateBarDto, ['created_by'] as const),
) { }





