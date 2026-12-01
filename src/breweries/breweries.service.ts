import { Injectable } from '@nestjs/common';
import { CreateBreweryDto } from './dto/create-brewery.dto';
import { UpdateBreweryDto } from './dto/update-brewery.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Brewery } from './entities/brewery.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BreweriesService {
  constructor(
    @InjectRepository(Brewery)
    private readonly breweriesRepository: Repository<Brewery>,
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

  update(id: string, updateBreweryDto: UpdateBreweryDto) {
    return this.breweriesRepository.update({ brewery_id: id }, updateBreweryDto);
  }

  remove(id: string) {
    return this.breweriesRepository.delete({ brewery_id: id });
  }
}
