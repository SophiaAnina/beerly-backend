import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BeerReviewsService } from './beer-reviews.service';
import { BeerReviewsController } from './beer-reviews.controller';
import { BeerReview } from './entities/beer-review.entity';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';
import { JwtModule } from '@nestjs/jwt';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BeerReview, BarBeer, BeerFlavor, User]), JwtModule],
  controllers: [BeerReviewsController],
  providers: [BeerReviewsService],
})
export class BeerReviewsModule { }
