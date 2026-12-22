import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarsService } from './bars.service';
import { BarsController } from './bars.controller';
import { Bar } from './entities/bar.entity';
import { User } from '../users/entities/user.entity';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';
import { Beer } from '../beers/entities/beer.entity';
import { BeerServing } from '../beer-servings/entities/beer-serving.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Bar, User, Atmosphere, Characteristic, BarBeer, Beer, BeerServing])],

  controllers: [BarsController],
  providers: [BarsService],
})
export class BarsModule { }
