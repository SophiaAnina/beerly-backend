import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BeerType, BeerTypeSchema } from './entities/beer-type.entity';
import { BeerTypesService } from './beer-types.service';
import { BeerTypesController } from './beer-types.controller';
import { User, UserSchema } from '../users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BeerType.name, schema: BeerTypeSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [BeerTypesController],
  providers: [BeerTypesService],
})
export class BeerTypesModule { }
