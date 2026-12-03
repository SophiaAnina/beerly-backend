import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateBarReviewDto } from './create-bar-review.dto';

export class UpdateBarReviewDto extends PartialType(CreateBarReviewDto) { }

