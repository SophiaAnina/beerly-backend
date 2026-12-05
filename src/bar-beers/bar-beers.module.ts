import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarBeersService } from './bar-beers.service';
import { BarBeersController } from './bar-beers.controller';
import { BarBeer } from './entities/bar-beer.entity';
import { Bar } from '../bars/entities/bar.entity';
import { Beer } from '../beers/entities/beer.entity';
import { BeerServing } from '../beer-servings/entities/beer-serving.entity';
import { JwtModule } from '@nestjs/jwt';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BarBeer, Bar, Beer, BeerServing, User]), JwtModule],
  controllers: [BarBeersController],
  providers: [BarBeersService],
})
export class BarBeersModule { }
