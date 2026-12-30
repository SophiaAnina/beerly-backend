import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Brewery } from './entities/brewery.entity';
import { BreweriesService } from './breweries.service';
import { BreweriesController } from './breweries.controller';
import { User } from '../users/entities/user.entity';
import { Beer } from '../beers/entities/beer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Brewery, Beer, User])],
  controllers: [BreweriesController],
  providers: [BreweriesService],
})
export class BreweriesModule { }
