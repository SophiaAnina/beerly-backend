import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BeerType } from './entities/beer-type.entity';
import { BeerTypesService } from './beer-types.service';
import { BeerTypesController } from './beer-types.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BeerType])],
  controllers: [BeerTypesController],
  providers: [BeerTypesService],
})
export class BeerTypesModule { }
