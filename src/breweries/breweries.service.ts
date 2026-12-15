import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBreweryDto } from './dto/create-brewery.dto';
import { UpdateBreweryDto } from './dto/update-brewery.dto';
import { Brewery } from './entities/brewery.entity';

@Injectable()
export class BreweriesService {
  constructor(
    @InjectModel(Brewery.name)
    private readonly breweryModel: Model<Brewery>,
  ) { }
  create(createBreweryDto: CreateBreweryDto) {
    return this.breweryModel.create({
      brewery_name: createBreweryDto.brewery_name,
    });
  }

  findAll() {
    return this.breweryModel.find();
  }

  findOne(id: string) {
    return this.breweryModel.findOne({ brewery_id: id });
  }

  update(id: string, updateBreweryDto: UpdateBreweryDto) {
    return this.breweryModel.updateOne({ brewery_id: id }, updateBreweryDto);
  }

  remove(id: string) {
    return this.breweryModel.deleteOne({ brewery_id: id });
  }
}
