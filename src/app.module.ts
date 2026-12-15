import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    UsersModule,
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI', 'mongodb://localhost:27017/db-eksamen'),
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
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
