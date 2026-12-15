import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BarReviewsService } from './bar-reviews.service';
import { BarReviewsController } from './bar-reviews.controller';
import { BarReview, BarReviewSchema } from './entities/bar-review.entity';
import { Bar, BarSchema } from '../bars/entities/bar.entity';
import { Atmosphere, AtmosphereSchema } from '../atmospheres/entities/atmosphere.entity';
import { Characteristic, CharacteristicSchema } from '../characteristics/entities/characteristic.entity';
import { User, UserSchema } from '../users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BarReview.name, schema: BarReviewSchema },
      { name: Bar.name, schema: BarSchema },
      { name: Atmosphere.name, schema: AtmosphereSchema },
      { name: Characteristic.name, schema: CharacteristicSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [BarReviewsController],
  providers: [BarReviewsService],
})
export class BarReviewsModule { }
