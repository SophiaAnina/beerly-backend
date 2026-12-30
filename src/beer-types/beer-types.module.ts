import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BeerType } from './entities/beer-type.entity';
import { BeerTypesService } from './beer-types.service';
import { BeerTypesController } from './beer-types.controller';
import { User } from '../users/entities/user.entity';
import { Beer } from '../beers/entities/beer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BeerType, Beer, User])],
  controllers: [BeerTypesController],
  providers: [BeerTypesService],
})
export class BeerTypesModule { }
