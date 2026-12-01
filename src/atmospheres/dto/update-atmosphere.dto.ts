import { PartialType } from '@nestjs/mapped-types';
import { CreateAtmosphereDto } from './create-atmosphere.dto';

export class UpdateAtmosphereDto extends PartialType(CreateAtmosphereDto) {}
