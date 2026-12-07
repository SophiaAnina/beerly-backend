import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsArray, IsOptional, IsUUID } from 'class-validator';
import { CreateBarDto } from './create-bar.dto';

export class UpdateBarDto extends PartialType(
  OmitType(CreateBarDto, ['atmosphere_id', 'characteristic_id'] as const),
) {
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  atmosphere_ids?: string[];

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  characteristic_ids?: string[];
}



