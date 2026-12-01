import { Injectable } from '@nestjs/common';
import { CreateBeerTypeDto } from './dto/create-beer-type.dto';
import { UpdateBeerTypeDto } from './dto/update-beer-type.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BeerType } from './entities/beer-type.entity';

@Injectable()
export class BeerTypesService {
  constructor(
    @InjectRepository(BeerType)
    private readonly beerTypesRepository: Repository<BeerType>,
  ) { }
  create(createBeerTypeDto: CreateBeerTypeDto) {
    const beerType = this.beerTypesRepository.create({
      beer_type_name: createBeerTypeDto.beer_type_name,
    });

    return this.beerTypesRepository.save(beerType);
  }

  findAll() {
    return this.beerTypesRepository.find();
  }

  findOne(id: string) {
    return this.beerTypesRepository.findOneBy({ beer_type_id: id });
  }

  update(id: string, updateBeerTypeDto: UpdateBeerTypeDto) {
    return `This action updates a #${id} beerType`;
  }

  remove(id: string) {
    return `This action removes a #${id} beerType`;
  }
}
