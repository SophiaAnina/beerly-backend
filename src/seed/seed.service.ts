import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { ObjectLiteral, Repository } from 'typeorm';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { Bar } from '../bars/entities/bar.entity';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';
import { BeerServing } from '../beer-servings/entities/beer-serving.entity';
import { BeerType } from '../beer-types/entities/beer-type.entity';
import { Beer } from '../beers/entities/beer.entity';
import { Brewery } from '../breweries/entities/brewery.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';

const ATMOSPHERES = ['Cozy', 'Lively', 'Quiet', 'Romantic', 'Sporty', 'Hipster', 'Dive'];
const CHARACTERISTICS = ['Craft beer', 'Cocktails', 'Live music', 'Outdoor seating', 'Pool table', 'Dog friendly', 'Cheap beer'];
const SERVINGS = ['Draught', 'Bottle'];
const BEER_TYPES = ['Pilsner', 'Lager', 'Pale Ale', 'Wheat', 'Stout'];
const BEER_FLAVORS = ['Crisp', 'Malty', 'Hoppy', 'Fruity', 'Roasty', 'Bitter'];
const BREWERIES = ['Carlsberg', 'Tuborg', 'Albani', 'Mikkeller'];

const BEERS = [
  { name: 'Carlsberg Pilsner', abv: 4.6, brewery: 'Carlsberg', type: 'Pilsner', flavor: 'Crisp' },
  { name: 'Tuborg Classic', abv: 4.6, brewery: 'Tuborg', type: 'Lager', flavor: 'Malty' },
  { name: 'Tuborg Grøn', abv: 4.6, brewery: 'Tuborg', type: 'Pilsner', flavor: 'Crisp' },
  { name: 'Albani Odense Pilsner', abv: 4.6, brewery: 'Albani', type: 'Pilsner', flavor: 'Bitter' },
  { name: "Mikkeller Drink'in the Sun", abv: 4.5, brewery: 'Mikkeller', type: 'Wheat', flavor: 'Fruity' },
  { name: 'Mikkeller Peter, Pale and Mary', abv: 4.6, brewery: 'Mikkeller', type: 'Pale Ale', flavor: 'Hoppy' },
  { name: 'Mikkeller Beer Geek Breakfast', abv: 7.5, brewery: 'Mikkeller', type: 'Stout', flavor: 'Roasty' },
];

// Coordinates come from OpenStreetMap (via places.pub); prices are in kr per 40 cl draught
const BARS = [
  { name: 'Zoo Bar', atmospheres: ['Lively', 'Dive'], latitude: 55.68101, longitude: 12.58066, prices: { 'Carlsberg Pilsner': 35, 'Tuborg Classic': 35, 'Albani Odense Pilsner': 40 } },
  { name: "Charlie's Bar", atmospheres: ['Lively', 'Sporty'], latitude: 55.68061, longitude: 12.58029, prices: { 'Carlsberg Pilsner': 38, 'Tuborg Grøn': 38, 'Tuborg Classic': 40 } },
  { name: 'Kakadu Bar', atmospheres: ['Lively', 'Hipster'], latitude: 55.67273, longitude: 12.56161, prices: { 'Tuborg Classic': 45, 'Carlsberg Pilsner': 45, 'Albani Odense Pilsner': 50 } },
  { name: 'Library Bar', atmospheres: ['Cozy', 'Romantic'], latitude: 55.67386, longitude: 12.5647, prices: { 'Carlsberg Pilsner': 62, 'Tuborg Classic': 60, "Mikkeller Drink'in the Sun": 75 } },
  { name: "Heidi's Bier Bar", atmospheres: ['Cozy', 'Hipster'], latitude: 55.67739, longitude: 12.56946, prices: { 'Carlsberg Pilsner': 48, 'Albani Odense Pilsner': 52, 'Mikkeller Peter, Pale and Mary': 65 } },
  { name: 'Ølbaren', atmospheres: ['Cozy', 'Quiet'], latitude: 55.68928, longitude: 12.55788, prices: { 'Tuborg Grøn': 42, 'Albani Odense Pilsner': 48, 'Mikkeller Peter, Pale and Mary': 68 } },
  { name: 'Ølsnedkeren Ølbar', atmospheres: ['Hipster', 'Quiet'], latitude: 55.68593, longitude: 12.55234, prices: { 'Mikkeller Peter, Pale and Mary': 70, "Mikkeller Drink'in the Sun": 72, 'Mikkeller Beer Geek Breakfast': 85 } },
  { name: 'Mikkeller Bar Viktoriagade', atmospheres: ['Hipster', 'Lively'], latitude: 55.67196, longitude: 12.55755, prices: { 'Mikkeller Peter, Pale and Mary': 75, "Mikkeller Drink'in the Sun": 78, 'Mikkeller Beer Geek Breakfast': 95 } },
];

const DRAUGHT_SIZE_CL = 40;

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Atmosphere) private readonly atmospheres: Repository<Atmosphere>,
    @InjectRepository(Characteristic) private readonly characteristics: Repository<Characteristic>,
    @InjectRepository(BeerServing) private readonly servings: Repository<BeerServing>,
    @InjectRepository(BeerType) private readonly types: Repository<BeerType>,
    @InjectRepository(BeerFlavor) private readonly flavors: Repository<BeerFlavor>,
    @InjectRepository(Brewery) private readonly breweries: Repository<Brewery>,
    @InjectRepository(Beer) private readonly beers: Repository<Beer>,
    @InjectRepository(Bar) private readonly bars: Repository<Bar>,
    @InjectRepository(BarBeer) private readonly barBeers: Repository<BarBeer>,
  ) { }

  // Idempotent: only creates rows that are missing, so it is safe on every start
  async onApplicationBootstrap() {
    if (this.config.get('SEED_DATA') === 'false') return;

    const atmospheres = await this.ensureNamed(this.atmospheres, 'atmosphere_name', ATMOSPHERES);
    await this.ensureNamed(this.characteristics, 'characteristic_name', CHARACTERISTICS);
    const servings = await this.ensureNamed(this.servings, 'beer_serving_name', SERVINGS);
    const types = await this.ensureNamed(this.types, 'beer_type_name', BEER_TYPES);
    const flavors = await this.ensureNamed(this.flavors, 'beer_flavor_name', BEER_FLAVORS);
    const breweries = await this.ensureNamed(this.breweries, 'brewery_name', BREWERIES);

    const beers = new Map<string, Beer>();
    for (const data of BEERS) {
      let beer = await this.beers.findOneBy({ beer_name: data.name });
      beer ??= await this.beers.save(
        this.beers.create({
          beer_name: data.name,
          beer_abv: data.abv,
          brewery: breweries.get(data.brewery),
          beer_type: types.get(data.type),
          beer_flavor: flavors.get(data.flavor),
          beer_is_active: true,
        }),
      );
      beers.set(data.name, beer);
    }

    const draught = servings.get('Draught')!;
    for (const data of BARS) {
      let bar = await this.bars.findOne({ where: { bar_name: data.name }, relations: { atmospheres: true } });
      bar ??= await this.bars.save(
        this.bars.create({
          bar_name: data.name,
          bar_address: 'Copenhagen, Denmark',
          bar_latitude: data.latitude,
          bar_longitude: data.longitude,
          created_by: 'seed',
          is_verified: true,
          verified_at: new Date(),
          deleted_at: null,
        }),
      );
      if (!bar.atmospheres?.length) {
        bar.atmospheres = data.atmospheres.map((name) => atmospheres.get(name)!);
        await this.bars.save(bar);
      }

      for (const [beerName, price] of Object.entries(data.prices)) {
        const beer = beers.get(beerName)!;
        const exists = await this.barBeers.existsBy({
          bar: { bar_id: bar.bar_id },
          beer: { beer_id: beer.beer_id },
          beer_serving: { beer_serving_id: draught.beer_serving_id },
        });
        if (exists) continue;
        await this.barBeers.save(
          this.barBeers.create({
            bar,
            beer,
            beer_serving: draught,
            bar_beer_size: DRAUGHT_SIZE_CL,
            bar_beer_price: price,
            bar_beer_is_active: true,
          }),
        );
      }
    }
    this.logger.log('Seed data is in place');
  }

  private async ensureNamed<T extends ObjectLiteral>(repo: Repository<T>, column: string, names: string[]) {
    const result = new Map<string, T>();
    for (const name of names) {
      const existing = await repo.findOneBy({ [column]: name } as never);
      result.set(name, existing ?? (await repo.save(repo.create({ [column]: name } as never) as unknown as T)));
    }
    return result;
  }
}
