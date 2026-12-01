import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/entities/user.entity';
import { BeersModule } from './beers/beers.module';
import { BreweriesModule } from './breweries/breweries.module';
import { BeerTypesModule } from './beer-types/beer-types.module';
import { BeerServingsModule } from './beer-servings/beer-servings.module';
import { BeerFlavorsModule } from './beer-flavors/beer-flavors.module';
import { BeerReviewsModule } from './beer-reviews/beer-reviews.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UsersModule,
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: configService.getOrThrow<'postgres'>('DB_TYPE'),
        host: configService.getOrThrow<string>('DB_HOST'),
        port: Number(configService.getOrThrow<string>('DB_PORT')),
        username: configService.getOrThrow<string>('DB_USERNAME'),
        password: configService.getOrThrow<string>('DB_PASSWORD'),
        database: configService.getOrThrow<string>('DB_DATABASE'),
        entities: [User],
        synchronize: true,
        autoLoadEntities: true,
      }),
    }),
    BeersModule,
    BreweriesModule,
    BeerTypesModule,
    BeerServingsModule,
    BeerFlavorsModule,
    BeerReviewsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
