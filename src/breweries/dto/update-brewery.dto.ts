import { PartialType } from '@nestjs/mapped-types';
import { CreateBreweryDto } from './create-brewery.dto';

export class UpdateBreweryDto extends PartialType(CreateBreweryDto) {}
