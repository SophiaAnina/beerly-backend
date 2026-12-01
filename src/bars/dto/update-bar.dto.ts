import { PartialType } from '@nestjs/mapped-types';
import { CreateBarDto } from './create-bar.dto';
import { IsArray, IsUUID } from 'class-validator';
export class UpdateBarDto extends PartialType(CreateBarDto) {
    @IsArray()
    @IsUUID('4', { each: true })
    atmosphere_ids: string[];
}





