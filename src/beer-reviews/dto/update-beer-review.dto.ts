import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateBeerReviewDto } from './create-beer-review.dto';

export class UpdateBeerReviewDto extends PartialType(
  OmitType(CreateBeerReviewDto, ['bar_beer_id'] as const),
) {}
