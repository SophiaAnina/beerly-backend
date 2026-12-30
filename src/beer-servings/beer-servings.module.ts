import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BeerServingsService } from './beer-servings.service';
import { BeerServingsController } from './beer-servings.controller';
import { BeerServing } from './entities/beer-serving.entity';
import { User } from '../users/entities/user.entity';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BeerServing, BarBeer, User])],
  controllers: [BeerServingsController],
  providers: [BeerServingsService],
})
export class BeerServingsModule { }
