import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateBarReviewDto } from './create-bar-review.dto';

export class UpdateBarReviewDto extends PartialType(OmitType(CreateBarReviewDto, ['bar_id', 'user_id'] as const)) { }

