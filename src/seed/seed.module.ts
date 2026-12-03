import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { Bar } from '../bars/entities/bar.entity';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';
import { BeerServing } from '../beer-servings/entities/beer-serving.entity';
import { BeerType } from '../beer-types/entities/beer-type.entity';
import { Beer } from '../beers/entities/beer.entity';
import { Brewery } from '../breweries/entities/brewery.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';
import { SeedService } from './seed.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Atmosphere, Characteristic, BeerServing, BeerType, BeerFlavor, Brewery, Beer, Bar, BarBeer]),
  ],
  providers: [SeedService],
})
export class SeedModule { }
