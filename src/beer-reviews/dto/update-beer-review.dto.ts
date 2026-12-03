import { PartialType } from '@nestjs/mapped-types';
import { CreateBeerReviewDto } from './create-beer-review.dto';

export class UpdateBeerReviewDto extends PartialType(CreateBeerReviewDto) { }
