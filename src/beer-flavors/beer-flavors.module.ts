import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BeerFlavorsService } from './beer-flavors.service';
import { BeerFlavorsController } from './beer-flavors.controller';
import { BeerFlavor } from './entities/beer-flavor.entity';
import { User } from '../users/entities/user.entity';
import { Beer } from '../beers/entities/beer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BeerFlavor, Beer, User])],
  controllers: [BeerFlavorsController],
  providers: [BeerFlavorsService],
})
export class BeerFlavorsModule { }
