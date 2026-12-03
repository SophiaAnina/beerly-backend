import { PartialType } from '@nestjs/mapped-types';
import { CreateBeerServingDto } from './create-beer-serving.dto';

export class UpdateBeerServingDto extends PartialType(CreateBeerServingDto) {}
