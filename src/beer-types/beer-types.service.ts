import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBeerTypeDto } from './dto/create-beer-type.dto';
import { UpdateBeerTypeDto } from './dto/update-beer-type.dto';
import { BeerType } from './entities/beer-type.entity';

@Injectable()
export class BeerTypesService {
  constructor(
    @InjectModel(BeerType.name)
    private readonly beerTypeModel: Model<BeerType>,
  ) { }
  create(createBeerTypeDto: CreateBeerTypeDto) {
    return this.beerTypeModel.create({
      beer_type_name: createBeerTypeDto.beer_type_name,
    });
  }

  findAll() {
    return this.beerTypeModel.find();
  }

  findOne(id: string) {
    return this.beerTypeModel.findOne({ beer_type_id: id });
  }

  update(id: string, updateBeerTypeDto: UpdateBeerTypeDto) {
    return `This action updates a #${id} beerType`;
  }

  remove(id: string) {
    return `This action removes a #${id} beerType`;
  }
}
