import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BeerFlavorsService } from './beer-flavors.service';
import { BeerFlavorsController } from './beer-flavors.controller';
import { BeerFlavor } from './entities/beer-flavor.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BeerFlavor, User])],
  controllers: [BeerFlavorsController],
  providers: [BeerFlavorsService],
})
export class BeerFlavorsModule { }
