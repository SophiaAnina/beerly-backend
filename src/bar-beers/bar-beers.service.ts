import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBarBeerDto } from './dto/create-bar-beer.dto';
import { UpdateBarBeerDto } from './dto/update-bar-beer.dto';
import { BarBeer } from './entities/bar-beer.entity';
import { Bar } from '../bars/entities/bar.entity';
import { Beer } from '../beers/entities/beer.entity';
import { BeerServing } from '../beer-servings/entities/beer-serving.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class BarBeersService {
  constructor(
    @InjectRepository(BarBeer)
    private readonly barBeersRepository: Repository<BarBeer>,
    @InjectRepository(Bar)
    private readonly barRepository: Repository<Bar>,
    @InjectRepository(Beer)
    private readonly beerRepository: Repository<Beer>,
    @InjectRepository(BeerServing)
    private readonly beerServingRepository: Repository<BeerServing>,
  ) { }


  async create(createBarBeerDto: CreateBarBeerDto) {
    const bar = await this.barRepository.findOneBy({
      bar_id: createBarBeerDto.bar_id,
    });
    if (!bar) {
      throw new NotFoundException(`Bar with ID ${createBarBeerDto.bar_id} not found`,);
    }
    const beer = await this.beerRepository.findOneBy({
      beer_id: createBarBeerDto.beer_id,
    });
    if (!beer) {
      throw new NotFoundException(`Beer with ID ${createBarBeerDto.beer_id} not found`,);
    }
    const beerServing = await this.beerServingRepository.findOneBy({
      beer_serving_id: createBarBeerDto.beer_serving_id
    });
    if (!beerServing) {
      throw new NotFoundException(`Serving type with ID ${createBarBeerDto.beer_serving_id}not found `,);
    }
    const bar_beer = this.barBeersRepository.create({
      bar: bar,
      beer: beer,
      beer_serving: beerServing,
      bar_beer_size: createBarBeerDto.bar_beer_size,
      bar_beer_price: createBarBeerDto.bar_beer_price,


      bar_beer_is_active: createBarBeerDto.bar_beer_is_active ?? true,
    });
    const savedBarBeer = await this.barBeersRepository.save(bar_beer);
    return savedBarBeer;



  }

  findByBar(barId: string) {
    return this.barBeersRepository.find({
      where: { bar: { bar_id: barId }, bar_beer_is_active: true },
      relations: { beer: true, beer_serving: true },
      order: { bar_beer_price: 'ASC' },
    });
  }

  async findAll(): Promise<BarBeer[]> {
    return this.barBeersRepository.find({
      select: {
        bar_beer_id: true,
        bar_beer_size: true,
        bar_beer_price: true,
        bar_beer_created: true,
        bar_beer_is_active: true,
      },
      relations: {
        bar: true,
        beer: true,
        beer_serving: true,
      }
    })
  }

  async findOne(id: string) {
    const bar_beer = await this.barBeersRepository.findOne({
      where: { bar_beer_id: id },
      select: {
        bar_beer_id: true,
        bar_beer_size: true,
        bar_beer_price: true,
        bar_beer_is_active: true,
      },
      relations: {
        bar: true,
        beer: true,
        beer_serving: true,
      },
    });
    if (!bar_beer) {
      throw new NotFoundException(`Bar Beer with ID ${id} not found`,);
    }
    return bar_beer;

  }

  update(id: string, updateBarBeerDto: UpdateBarBeerDto) {
    return `This action updates a #${id} barBeer`;
  }

  remove(id: string) {
    return `This action removes a #${id} barBeer`;
  }
}
