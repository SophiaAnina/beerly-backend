import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AtmospheresService } from './atmospheres.service';
import { AtmospheresController } from './atmospheres.controller';
import { Atmosphere } from './entities/atmosphere.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Atmosphere])],
  controllers: [AtmospheresController],
  providers: [AtmospheresService],
})
export class AtmospheresModule { }
