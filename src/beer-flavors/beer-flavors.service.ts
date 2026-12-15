import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBeerFlavorDto } from './dto/create-beer-flavor.dto';
import { UpdateBeerFlavorDto } from './dto/update-beer-flavor.dto';
import { BeerFlavor } from './entities/beer-flavor.entity';

@Injectable()
export class BeerFlavorsService {
  constructor(
    @InjectModel(BeerFlavor.name)
    private readonly beerFlavorModel: Model<BeerFlavor>,
  ) { }
  async create(createBeerFlavorDto: CreateBeerFlavorDto) {
    return await this.beerFlavorModel.create({
      beer_flavor_name: createBeerFlavorDto.beer_flavor_name,
    });
  }

  findAll() {
    return this.beerFlavorModel.find();
  }

  async findOne(id: string) {
    return this.beerFlavorModel.findOne({ beer_flavor_id: id });
  }

  update(id: string, updateBeerFlavorDto: UpdateBeerFlavorDto) {
    return `This action updates a #${id} beerFlavor`;
  }

  remove(id: string) {
    return `This action removes a #${id} beerFlavor`;
  }
}
