import { Injectable } from '@nestjs/common';
import { CreateBeerServingDto } from './dto/create-beer-serving.dto';
import { UpdateBeerServingDto } from './dto/update-beer-serving.dto';
import { BeerServing } from './entities/beer-serving.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class BeerServingsService {
  constructor(
    @InjectRepository(BeerServing)
    private readonly beerServingsRepository: Repository<BeerServing>,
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




  update(id: string, updateBeerServingDto: UpdateBeerServingDto) {
    return `This action updates a #${id} beerServing`;
  }

  remove(id: string) {
    return `This action removes a #${id} beerServing`;
  }
}
