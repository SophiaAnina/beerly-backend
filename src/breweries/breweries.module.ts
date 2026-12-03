import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Brewery } from './entities/brewery.entity';
import { BreweriesService } from './breweries.service';
import { BreweriesController } from './breweries.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Brewery])],
  controllers: [BreweriesController],
  providers: [BreweriesService],
})
export class BreweriesModule { }
