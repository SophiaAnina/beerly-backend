import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBeerServingDto } from './dto/create-beer-serving.dto';
import { UpdateBeerServingDto } from './dto/update-beer-serving.dto';
import { BeerServing } from './entities/beer-serving.entity';

@Injectable()
export class BeerServingsService {
  constructor(
    @InjectModel(BeerServing.name)
    private readonly beerServingModel: Model<BeerServing>,
  ) { }
  async create(createBeerServingDto: CreateBeerServingDto) {
    return await this.beerServingModel.create(createBeerServingDto);
  }

  findAll() {
    return this.beerServingModel.find();
  }

  async findOne(id: string) {
    return this.beerServingModel.findOne({ beer_serving_id: id });
  }

  update(id: string, updateBeerServingDto: UpdateBeerServingDto) {
    return `This action updates a #${id} beerServing`;
  }

  remove(id: string) {
    return `This action removes a #${id} beerServing`;
  }
}
