import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CharacteristicsService } from './characteristics.service';
import { CharacteristicsController } from './characteristics.controller';
import { Characteristic } from './entities/characteristic.entity';
import { User } from '../users/entities/user.entity';
import { Bar } from '../bars/entities/bar.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Characteristic, Bar, User])],
  controllers: [CharacteristicsController],
  providers: [CharacteristicsService],
})
export class CharacteristicsModule { }
