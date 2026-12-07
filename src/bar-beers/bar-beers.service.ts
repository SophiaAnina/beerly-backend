import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBarBeerDto } from './dto/create-bar-beer.dto';
import { UpdateBarBeerDto } from './dto/update-bar-beer.dto';
import { BarBeer } from './entities/bar-beer.entity';
import { Bar } from '../bars/entities/bar.entity';
import { Beer } from '../beers/entities/beer.entity';
import { BeerServing } from '../beer-servings/entities/beer-serving.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../user_role_enum';
import type { AuthenticatedRequest } from '../auth/auth.guard';

@Injectable()
export class BarBeersService {
  constructor(
    @InjectRepository(BarBeer)
    private readonly barBeersRepository: Repository<BarBeer>,
    @InjectRepository(Bar)
    private readonly barRepository: Repository<Bar>,
    @InjectRepository(Beer)
    private readonly beerRepository: Repository<Beer>,
    @InjectRepository(BeerServing)
    private readonly beerServingRepository: Repository<BeerServing>,
  ) { }


  async create(
    createBarBeerDto: CreateBarBeerDto,
    actor: AuthenticatedRequest['user'],
  ) {
    const bar = await this.barRepository.findOneBy({
      bar_id: createBarBeerDto.bar_id,
    });
    if (!bar) {
      throw new NotFoundException(`Bar with ID ${createBarBeerDto.bar_id} not found`,);
    }
    if (actor.role === UserRole.USER && bar.created_by !== actor.id) {
      throw new ForbiddenException('You can only add beer to your own bars');
    }
    const beer = await this.beerRepository.findOneBy({
      beer_id: createBarBeerDto.beer_id,
    });
    if (!beer) {
      throw new NotFoundException(`Beer with ID ${createBarBeerDto.beer_id} not found`,);
    }
    const beerServing = await this.beerServingRepository.findOneBy({
      beer_serving_id: createBarBeerDto.beer_serving_id
    });
    if (!beerServing) {
      throw new NotFoundException(`Serving type with ID ${createBarBeerDto.beer_serving_id}not found `,);
    }
    const bar_beer = this.barBeersRepository.create({
      bar: bar,
      beer: beer,
      beer_serving: beerServing,
      bar_beer_size: createBarBeerDto.bar_beer_size,
      bar_beer_price: createBarBeerDto.bar_beer_price,


      bar_beer_is_active: createBarBeerDto.bar_beer_is_active
    });
    const savedBarBeer = await this.barBeersRepository.save(bar_beer);
    return savedBarBeer;



  }

  async findAll(): Promise<BarBeer[]> {
    return this.barBeersRepository.find({
      select: {
        bar_beer_id: true,
        bar_beer_size: true,
        bar_beer_price: true,
        bar_beer_created: true,
        bar_beer_is_active: true,
      },
      relations: {
        bar: true,
        beer: { beer_type: true },
        beer_serving: true,
      }
    })
  }

  async findOne(id: string) {
    const bar_beer = await this.barBeersRepository.findOne({
      where: { bar_beer_id: id },
      select: {
        bar_beer_id: true,
        bar_beer_size: true,
        bar_beer_price: true,
        bar_beer_is_active: true,
      },
      relations: {
        bar: true,
        beer: true,
        beer_serving: true,
      },
    });
    if (!bar_beer) {
      throw new NotFoundException(`Bar Beer with ID ${id} not found`,);
    }
    return bar_beer;

  }

  async update(
    id: string,
    updateBarBeerDto: UpdateBarBeerDto,
    actor: AuthenticatedRequest['user'],
  ) {
    const barBeer = await this.barBeersRepository.findOne({
      where: { bar_beer_id: id },
      relations: { bar: true },
    });
    if (!barBeer) {
      throw new NotFoundException(`Bar Beer with ID ${id} not found`);
    }
    if (actor.role === UserRole.USER && barBeer.bar.created_by !== actor.id) {
      throw new ForbiddenException('You can only update beer at your own bars');
    }

    if (updateBarBeerDto.beer_serving_id !== undefined) {
      const beerServing = await this.beerServingRepository.findOneBy({
        beer_serving_id: updateBarBeerDto.beer_serving_id,
      });
      if (!beerServing) {
        throw new NotFoundException(
          `Serving type with ID ${updateBarBeerDto.beer_serving_id} not found`,
        );
      }
      barBeer.beer_serving = beerServing;
    }
    if (updateBarBeerDto.bar_beer_size !== undefined) {
      barBeer.bar_beer_size = updateBarBeerDto.bar_beer_size;
    }
    if (updateBarBeerDto.bar_beer_price !== undefined) {
      barBeer.bar_beer_price = updateBarBeerDto.bar_beer_price;
    }
    if (updateBarBeerDto.bar_beer_is_active !== undefined) {
      barBeer.bar_beer_is_active = updateBarBeerDto.bar_beer_is_active;
    }

    await this.barBeersRepository.save(barBeer);
    return this.findOne(id);
  }

  async remove(id: string, actor: AuthenticatedRequest['user']) {
    const barBeer = await this.barBeersRepository.findOne({
      where: { bar_beer_id: id },
      relations: { bar: true },
    });
    if (!barBeer) {
      throw new NotFoundException(`Bar Beer with ID ${id} not found`);
    }
    if (actor.role === UserRole.USER && barBeer.bar.created_by !== actor.id) {
      throw new ForbiddenException('You can only delete beer at your own bars');
    }

    const result = await this.barBeersRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Bar Beer with ID ${id} not found`);
    }
    return { deleted: true, bar_beer_id: id };
  }
}
