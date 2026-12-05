import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AtmospheresService } from './atmospheres.service';
import { AtmospheresController } from './atmospheres.controller';
import { Atmosphere } from './entities/atmosphere.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Atmosphere, User])],
  controllers: [AtmospheresController],
  providers: [AtmospheresService],
})
export class AtmospheresModule { }
