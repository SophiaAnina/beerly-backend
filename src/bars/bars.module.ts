import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarsService } from './bars.service';
import { BarsController } from './bars.controller';
import { Bar } from './entities/bar.entity';
import { User } from '../users/entities/user.entity';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';


@Module({
  imports: [TypeOrmModule.forFeature([Bar, User, Atmosphere, Characteristic]),],

  controllers: [BarsController],
  providers: [BarsService],
})
export class BarsModule { }
