import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BeersService } from './beers.service';
import { BeersController } from './beers.controller';
import { Beer, BeerSchema } from './entities/beer.entity';
import { BeerFlavor, BeerFlavorSchema } from '../beer-flavors/entities/beer-flavor.entity';
import { Brewery, BrewerySchema } from '../breweries/entities/brewery.entity';
import { BeerType, BeerTypeSchema } from '../beer-types/entities/beer-type.entity';
import { User, UserSchema } from '../users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Beer.name, schema: BeerSchema },
      { name: BeerFlavor.name, schema: BeerFlavorSchema },
      { name: Brewery.name, schema: BrewerySchema },
      { name: BeerType.name, schema: BeerTypeSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [BeersController],
  providers: [BeersService],
})
export class BeersModule { }
