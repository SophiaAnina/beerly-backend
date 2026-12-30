import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBeerServingDto } from './dto/create-beer-serving.dto';
import { UpdateBeerServingDto } from './dto/update-beer-serving.dto';
import { BeerServing } from './entities/beer-serving.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';

@Injectable()
export class BeerServingsService {
  constructor(
    @InjectRepository(BeerServing)
    private readonly beerServingsRepository: Repository<BeerServing>,
    @InjectRepository(BarBeer)
    private readonly barBeersRepository: Repository<BarBeer>,
  ) { }
  async create(createBeerServingDto: CreateBeerServingDto) {
    const beerServing = this.beerServingsRepository.create(createBeerServingDto);
    return await this.beerServingsRepository.save(beerServing);
  }


  findAll() {
    return this.beerServingsRepository.find();
  }


  async findOne(id: string) {
    const beerServing = await this.beerServingsRepository.findOne({
      where: { beer_serving_id: id },
    });
    return beerServing;
  }




  async update(id: string, updateBeerServingDto: UpdateBeerServingDto) {
    const serving = await this.beerServingsRepository.findOneBy({ beer_serving_id: id });
    if (!serving) throw new NotFoundException(`Beer serving with ID ${id} not found`);

    Object.assign(serving, updateBeerServingDto);
    return this.beerServingsRepository.save(serving);
  }

  async remove(id: string) {
    const serving = await this.beerServingsRepository.findOneBy({ beer_serving_id: id });
    if (!serving) throw new NotFoundException(`Beer serving with ID ${id} not found`);

    const offerings = await this.barBeersRepository.countBy({ beer_serving: { beer_serving_id: id } });
    if (offerings) throw new ConflictException('This serving is used by bar offerings and cannot be deleted');

    await this.beerServingsRepository.remove(serving);
    return { deleted: true, beer_serving_id: id };
  }
}
