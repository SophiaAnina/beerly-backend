import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBeerTypeDto } from './dto/create-beer-type.dto';
import { UpdateBeerTypeDto } from './dto/update-beer-type.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BeerType } from './entities/beer-type.entity';
import { Beer } from '../beers/entities/beer.entity';

@Injectable()
export class BeerTypesService {
  constructor(
    @InjectRepository(BeerType)
    private readonly beerTypesRepository: Repository<BeerType>,
    @InjectRepository(Beer)
    private readonly beersRepository: Repository<Beer>,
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

  async update(id: string, updateBeerTypeDto: UpdateBeerTypeDto) {
    const type = await this.beerTypesRepository.findOneBy({ beer_type_id: id });
    if (!type) throw new NotFoundException(`Beer type with ID ${id} not found`);

    Object.assign(type, updateBeerTypeDto);
    return this.beerTypesRepository.save(type);
  }

  async remove(id: string) {
    const type = await this.beerTypesRepository.findOneBy({ beer_type_id: id });
    if (!type) throw new NotFoundException(`Beer type with ID ${id} not found`);

    const beers = await this.beersRepository.countBy({ beer_type: { beer_type_id: id } });
    if (beers) throw new ConflictException('This beer type is assigned to beers and cannot be deleted');

    await this.beerTypesRepository.remove(type);
    return { deleted: true, beer_type_id: id };
  }
}
