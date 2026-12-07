import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarReviewsService } from './bar-reviews.service';
import { BarReviewsController } from './bar-reviews.controller';
import { BarReview } from './entities/bar-review.entity';
import { Bar } from '../bars/entities/bar.entity';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BarReview, Bar, Atmosphere, Characteristic, User])],
  controllers: [BarReviewsController],
  providers: [BarReviewsService],
})
export class BarReviewsModule { }
