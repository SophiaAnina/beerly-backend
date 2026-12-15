import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AtmospheresService } from './atmospheres.service';
import { AtmospheresController } from './atmospheres.controller';
import { Atmosphere, AtmosphereSchema } from './entities/atmosphere.entity';
import { User, UserSchema } from '../users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Atmosphere.name, schema: AtmosphereSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [AtmospheresController],
  providers: [AtmospheresService],
})
export class AtmospheresModule { }
