import { Injectable } from '@nestjs/common';
import { CreateBeerFlavorDto } from './dto/create-beer-flavor.dto';
import { UpdateBeerFlavorDto } from './dto/update-beer-flavor.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { BeerFlavor } from './entities/beer-flavor.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BeerFlavorsService {
  constructor(
    @InjectRepository(BeerFlavor)
    private readonly beerFlavorsRepository: Repository<BeerFlavor>,
  ) { }
  async create(createBeerFlavorDto: CreateBeerFlavorDto) {
    const beerFlavor = this.beerFlavorsRepository.create({
      beer_flavor_name: createBeerFlavorDto.beer_flavor_name,
    });

    return await this.beerFlavorsRepository.save(beerFlavor);
  }


  findAll() {
    return this.beerFlavorsRepository.find();
  }

  async findOne(id: string) {
    const beerFlavor = await this.beerFlavorsRepository.findOne({
      where: { beer_flavor_id: id },
    });
    return beerFlavor;
  }
  update(id: string, updateBeerFlavorDto: UpdateBeerFlavorDto) {
    return `This action updates a #${id} beerFlavor`;
  }

  remove(id: string) {
    return `This action removes a #${id} beerFlavor`;
  }
}
