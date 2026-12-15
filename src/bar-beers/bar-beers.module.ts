import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BarBeersService } from './bar-beers.service';
import { BarBeersController } from './bar-beers.controller';
import { BarBeer, BarBeerSchema } from './entities/bar-beer.entity';
import { Bar, BarSchema } from '../bars/entities/bar.entity';
import { Beer, BeerSchema } from '../beers/entities/beer.entity';
import { BeerServing, BeerServingSchema } from '../beer-servings/entities/beer-serving.entity';
import { User, UserSchema } from '../users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BarBeer.name, schema: BarBeerSchema },
      { name: Bar.name, schema: BarSchema },
      { name: Beer.name, schema: BeerSchema },
      { name: BeerServing.name, schema: BeerServingSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [BarBeersController],
  providers: [BarBeersService],
})
export class BarBeersModule { }
