import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BeerServingsService } from './beer-servings.service';
import { BeerServingsController } from './beer-servings.controller';
import { BeerServing, BeerServingSchema } from './entities/beer-serving.entity';
import { User, UserSchema } from '../users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BeerServing.name, schema: BeerServingSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [BeerServingsController],
  providers: [BeerServingsService],
})
export class BeerServingsModule { }
