import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BeerFlavorsService } from './beer-flavors.service';
import { BeerFlavorsController } from './beer-flavors.controller';
import { BeerFlavor } from './entities/beer-flavor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BeerFlavor])],
  controllers: [BeerFlavorsController],
  providers: [BeerFlavorsService],
})
export class BeerFlavorsModule { }
