import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateBarBeerDto } from './create-bar-beer.dto';

export class UpdateBarBeerDto extends PartialType(OmitType(CreateBarBeerDto, ['bar_id', 'beer_id'] as const)) { }
