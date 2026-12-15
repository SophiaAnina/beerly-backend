import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BarsService } from './bars.service';
import { BarsController } from './bars.controller';
import { Bar, BarSchema } from './entities/bar.entity';
import { User, UserSchema } from '../users/entities/user.entity';
import { Atmosphere, AtmosphereSchema } from '../atmospheres/entities/atmosphere.entity';
import { Characteristic, CharacteristicSchema } from '../characteristics/entities/characteristic.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Bar.name, schema: BarSchema },
      { name: User.name, schema: UserSchema },
      { name: Atmosphere.name, schema: AtmosphereSchema },
      { name: Characteristic.name, schema: CharacteristicSchema },
    ]),
  ],
  controllers: [BarsController],
  providers: [BarsService],
})
export class BarsModule { }
