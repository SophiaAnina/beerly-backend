import { PartialType } from '@nestjs/mapped-types';
import { CreateBeerTypeDto } from './create-beer-type.dto';

export class UpdateBeerTypeDto extends PartialType(CreateBeerTypeDto) {}
