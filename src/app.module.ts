import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/entities/user.entity';
import { Beer } from './beers/entities/beer.entity';
import { Bar } from './bars/entities/bar.entity';
import { Brewery } from './breweries/entities/brewery.entity';
import { Atmosphere } from './atmospheres/entities/atmosphere.entity';
import { Characteristic } from './characteristics/entities/characteristic.entity';
import { BeersModule } from './beers/beers.module';
import { BarsModule } from './bars/bars.module';
import { BreweriesModule } from './breweries/breweries.module';
import { AtmospheresModule } from './atmospheres/atmospheres.module';
import { CharacteristicsModule } from './characteristics/characteristics.module';
import { BeerTypesModule } from './beer-types/beer-types.module';
import { BeerServingsModule } from './beer-servings/beer-servings.module';
import { BeerFlavorsModule } from './beer-flavors/beer-flavors.module';
import { BarBeersModule } from './bar-beers/bar-beers.module';
import { BarReviewsModule } from './bar-reviews/bar-reviews.module';
import { BeerReviewsModule } from './beer-reviews/beer-reviews.module';
import { AuthModule } from './auth/auth.module';
import { ForgotPasswordModule } from './forgot-password/forgot-password.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    UsersModule,
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        entities: [User, Beer, Bar, Brewery, Atmosphere, Characteristic],
        synchronize: true,
        autoLoadEntities: true,
      }),
    }),
    BeersModule,
    BarsModule,
    BreweriesModule,
    AtmospheresModule,
    CharacteristicsModule,
    BeerTypesModule,
    BeerServingsModule,
    BeerFlavorsModule,
    BarBeersModule,
    BarReviewsModule,
    BeerReviewsModule,
    ForgotPasswordModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
