import { PartialType } from '@nestjs/mapped-types';
import { CreateBeerFlavorDto } from './create-beer-flavor.dto';

export class UpdateBeerFlavorDto extends PartialType(CreateBeerFlavorDto) {}
