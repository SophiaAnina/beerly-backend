import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBeerFlavorDto } from './dto/create-beer-flavor.dto';
import { UpdateBeerFlavorDto } from './dto/update-beer-flavor.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { BeerFlavor } from './entities/beer-flavor.entity';
import { Repository } from 'typeorm';
import { Beer } from '../beers/entities/beer.entity';

@Injectable()
export class BeerFlavorsService {
  constructor(
    @InjectRepository(BeerFlavor)
    private readonly beerFlavorsRepository: Repository<BeerFlavor>,
    @InjectRepository(Beer)
    private readonly beersRepository: Repository<Beer>,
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
  async update(id: string, updateBeerFlavorDto: UpdateBeerFlavorDto) {
    const flavor = await this.beerFlavorsRepository.findOneBy({ beer_flavor_id: id });
    if (!flavor) throw new NotFoundException(`Beer flavor with ID ${id} not found`);

    Object.assign(flavor, updateBeerFlavorDto);
    return this.beerFlavorsRepository.save(flavor);
  }

  async remove(id: string) {
    const flavor = await this.beerFlavorsRepository.findOneBy({ beer_flavor_id: id });
    if (!flavor) throw new NotFoundException(`Beer flavor with ID ${id} not found`);

    const beers = await this.beersRepository.countBy({ beer_flavor: { beer_flavor_id: id } });
    if (beers) throw new ConflictException('This flavor is assigned to beers and cannot be deleted');

    await this.beerFlavorsRepository.remove(flavor);
    return { deleted: true, beer_flavor_id: id };
  }
}
