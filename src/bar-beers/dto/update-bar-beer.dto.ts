import { PartialType } from '@nestjs/mapped-types';
import { CreateBarBeerDto } from './create-bar-beer.dto';

export class UpdateBarBeerDto extends PartialType(CreateBarBeerDto) {}
