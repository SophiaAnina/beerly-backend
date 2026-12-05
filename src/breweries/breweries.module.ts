import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Brewery } from './entities/brewery.entity';
import { BreweriesService } from './breweries.service';
import { BreweriesController } from './breweries.controller';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Brewery, User])],
  controllers: [BreweriesController],
  providers: [BreweriesService],
})
export class BreweriesModule { }
