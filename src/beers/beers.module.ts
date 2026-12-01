import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BeersService } from './beers.service';
import { BeersController } from './beers.controller';
import { Beer } from './entities/beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';
import { Brewery } from '../breweries/entities/brewery.entity';
import { BeerType } from '../beer-types/entities/beer-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Beer, BeerFlavor, Brewery, BeerType])],
  controllers: [BeersController],
  providers: [BeersService],
})
export class BeersModule { }
