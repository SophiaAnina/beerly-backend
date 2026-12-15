import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BreweriesService } from './breweries.service';
import { BreweriesController } from './breweries.controller';
import { Brewery, BrewerySchema } from './entities/brewery.entity';
import { User, UserSchema } from '../users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Brewery.name, schema: BrewerySchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [BreweriesController],
  providers: [BreweriesService],
})
export class BreweriesModule { }
