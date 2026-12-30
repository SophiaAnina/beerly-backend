import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBreweryDto } from './dto/create-brewery.dto';
import { UpdateBreweryDto } from './dto/update-brewery.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Brewery } from './entities/brewery.entity';
import { Repository } from 'typeorm';
import { Beer } from '../beers/entities/beer.entity';

@Injectable()
export class BreweriesService {
  constructor(
    @InjectRepository(Brewery)
    private readonly breweriesRepository: Repository<Brewery>,
    @InjectRepository(Beer)
    private readonly beersRepository: Repository<Beer>,
  ) { }
  create(createBreweryDto: CreateBreweryDto) {
    const brewery = this.breweriesRepository.create({
      brewery_name: createBreweryDto.brewery_name,
    });

    return this.breweriesRepository.save(brewery);
  }



  findAll() {
    return this.breweriesRepository.find();
  }

  findOne(id: string) {
    return this.breweriesRepository.findOneBy({ brewery_id: id });
  }

  async update(id: string, updateBreweryDto: UpdateBreweryDto) {
    const brewery = await this.breweriesRepository.findOneBy({ brewery_id: id });
    if (!brewery) throw new NotFoundException(`Brewery with ID ${id} not found`);

    Object.assign(brewery, updateBreweryDto);
    return this.breweriesRepository.save(brewery);
  }

  async remove(id: string) {
    const brewery = await this.breweriesRepository.findOneBy({ brewery_id: id });
    if (!brewery) throw new NotFoundException(`Brewery with ID ${id} not found`);

    const beers = await this.beersRepository.countBy({ brewery: { brewery_id: id } });
    if (beers) throw new ConflictException('This brewery is assigned to beers and cannot be deleted');

    await this.breweriesRepository.remove(brewery);
    return { deleted: true, brewery_id: id };
  }
}
