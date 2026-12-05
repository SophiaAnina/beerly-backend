import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateBarReviewDto } from './create-bar-review.dto';

export class UpdateBarReviewDto extends PartialType(
  OmitType(CreateBarReviewDto, ['bar_id'] as const),
) {}

