import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AtmospheresService } from './atmospheres.service';
import { AtmospheresController } from './atmospheres.controller';
import { Atmosphere } from './entities/atmosphere.entity';
import { User } from '../users/entities/user.entity';
import { Bar } from '../bars/entities/bar.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Atmosphere, Bar, User])],
  controllers: [AtmospheresController],
  providers: [AtmospheresService],
})
export class AtmospheresModule { }
