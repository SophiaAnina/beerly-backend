import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBeerDto } from './dto/create-beer.dto';
import { UpdateBeerDto } from './dto/update-beer.dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Beer } from './entities/beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';
import { Brewery } from '../breweries/entities/brewery.entity';
import { BeerType } from '../beer-types/entities/beer-type.entity';

@Injectable()
export class BeersService {
  constructor(
    @InjectRepository(Beer)
    private readonly beersRepository: Repository<Beer>,
    @InjectRepository(BeerFlavor)
    private readonly beerFlavorsRepository: Repository<BeerFlavor>,
    @InjectRepository(Brewery)
    private readonly breweriesRepository: Repository<Brewery>,
    @InjectRepository(BeerType)
    private readonly beerTypesRepository: Repository<BeerType>,
  ) { }

  async create(createBeerDto: CreateBeerDto) {
    const brewery = await this.breweriesRepository.findOneBy({
      brewery_id: createBeerDto.brewery_id,
    });
    if (!brewery) {
      throw new NotFoundException(`Brewery with ID ${createBeerDto.brewery_id} not found`);
    }

    const beerFlavor = await this.beerFlavorsRepository.findOneBy({
      beer_flavor_id: createBeerDto.beer_flavor_id,
    });
    if (!beerFlavor) {
      throw new NotFoundException(`Beer flavor with ID ${createBeerDto.beer_flavor_id} not found`);
    }

    const beerType = await this.beerTypesRepository.findOneBy({
      beer_type_id: createBeerDto.beer_type_id,
    });
    if (!beerType) {
      throw new NotFoundException(`Beer type with ID ${createBeerDto.beer_type_id} not found`,);
    }
    const beer = this.beersRepository.create({
      beer_name: createBeerDto.beer_name,
      beer_abv: createBeerDto.beer_abv,
      beer_flavor: beerFlavor,
      beer_type: beerType,
      brewery: brewery,
      beer_is_active: createBeerDto.beer_is_active,
    });
    const savedBeer = await this.beersRepository.save(beer);
    return savedBeer;
  }


  async findAll(): Promise<Beer[]> {

    return this.beersRepository.find({
      select: {
        beer_id: true,
        beer_name: true,
        beer_abv: true,
        beer_is_active: true,
      },
      relations: {
        beer_flavor: true,
        brewery: true,
        beer_type: true,
      },
    });
  }

  async findOne(id: string) {
    const beer = await this.beersRepository.findOne({
      where: { beer_id: id },
      select: {
        beer_id: true,
        beer_name: true,
        beer_abv: true,
        beer_is_active: true,
      },
      relations: {
        beer_flavor: true,
        brewery: true,
        beer_type: true,
      },
    });
    if (!beer) {
      throw new NotFoundException(`Beer with ID ${id} not found`);
    }
    return beer;
  }


  update(id: number, updateBeerDto: UpdateBeerDto) {
    return `This action updates a #${id} beer`;
  };

  remove(id: number) {
    return `This action removes a #${id} beer`;
  }
}