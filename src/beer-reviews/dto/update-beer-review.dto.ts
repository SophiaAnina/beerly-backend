import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateBeerReviewDto } from './create-beer-review.dto';

export class UpdateBeerReviewDto extends PartialType(OmitType(CreateBeerReviewDto, ['bar_beer_id', 'user_id'] as const)) { }
