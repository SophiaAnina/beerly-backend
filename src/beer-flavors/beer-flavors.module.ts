import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BeerFlavorsService } from './beer-flavors.service';
import { BeerFlavorsController } from './beer-flavors.controller';
import { BeerFlavor, BeerFlavorSchema } from './entities/beer-flavor.entity';
import { User, UserSchema } from '../users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BeerFlavor.name, schema: BeerFlavorSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [BeerFlavorsController],
  providers: [BeerFlavorsService],
})
export class BeerFlavorsModule { }
