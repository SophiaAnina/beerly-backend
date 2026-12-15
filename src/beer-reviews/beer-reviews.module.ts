import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BeerReviewsService } from './beer-reviews.service';
import { BeerReviewsController } from './beer-reviews.controller';
import { BeerReview, BeerReviewSchema } from './entities/beer-review.entity';
import { BarBeer, BarBeerSchema } from '../bar-beers/entities/bar-beer.entity';
import { BeerFlavor, BeerFlavorSchema } from '../beer-flavors/entities/beer-flavor.entity';
import { User, UserSchema } from '../users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BeerReview.name, schema: BeerReviewSchema },
      { name: BarBeer.name, schema: BarBeerSchema },
      { name: BeerFlavor.name, schema: BeerFlavorSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [BeerReviewsController],
  providers: [BeerReviewsService],
})
export class BeerReviewsModule { }
