import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBarBeerDto } from './dto/create-bar-beer.dto';
import { UpdateBarBeerDto } from './dto/update-bar-beer.dto';
import { BarBeer } from './entities/bar-beer.entity';
import { Bar } from '../bars/entities/bar.entity';
import { Beer } from '../beers/entities/beer.entity';
import { BeerServing } from '../beer-servings/entities/beer-serving.entity';
import { UserRole } from '../user_role_enum';
import type { AuthenticatedRequest } from '../auth/auth.guard';

const BAR_BEER_FIELDS =
  'bar_beer_id bar_beer_size bar_beer_price bar_beer_created bar_beer_is_active bar_id beer_id beer_serving_id';

@Injectable()
export class BarBeersService {
  constructor(
    @InjectModel(BarBeer.name)
    private readonly barBeerModel: Model<BarBeer>,
    @InjectModel(Bar.name)
    private readonly barModel: Model<Bar>,
    @InjectModel(Beer.name)
    private readonly beerModel: Model<Beer>,
    @InjectModel(BeerServing.name)
    private readonly beerServingModel: Model<BeerServing>,
  ) { }

  private async assertCanManageBar(barId: string, actor: AuthenticatedRequest['user'], message: string) {
    if (actor.role !== UserRole.USER) return;
    const bar = await this.barModel.findOne({ bar_id: barId, deleted_at: null });
    if (bar?.created_by !== actor.id) {
      throw new ForbiddenException(message);
    }
  }

  async create(
    createBarBeerDto: CreateBarBeerDto,
    actor: AuthenticatedRequest['user'],
  ) {
    const bar = await this.barModel.findOne({
      bar_id: createBarBeerDto.bar_id,
      deleted_at: null,
    });
    if (!bar) {
      throw new NotFoundException(`Bar with ID ${createBarBeerDto.bar_id} not found`,);
    }
    if (actor.role === UserRole.USER && bar.created_by !== actor.id) {
      throw new ForbiddenException('You can only add beer to your own bars');
    }
    const beer = await this.beerModel.findOne({
      beer_id: createBarBeerDto.beer_id,
    });
    if (!beer) {
      throw new NotFoundException(`Beer with ID ${createBarBeerDto.beer_id} not found`,);
    }
    const beerServing = await this.beerServingModel.findOne({
      beer_serving_id: createBarBeerDto.beer_serving_id
    });
    if (!beerServing) {
      throw new NotFoundException(`Serving type with ID ${createBarBeerDto.beer_serving_id}not found `,);
    }
    return this.barBeerModel.create({
      bar_id: bar.bar_id,
      beer_id: beer.beer_id,
      beer_serving_id: beerServing.beer_serving_id,
      bar_beer_size: createBarBeerDto.bar_beer_size,
      bar_beer_price: createBarBeerDto.bar_beer_price,
      bar_beer_is_active: createBarBeerDto.bar_beer_is_active,
    });
  }

  async findAll() {
    return this.barBeerModel
      .find()
      .select(BAR_BEER_FIELDS)
      .populate([
        { path: 'bar' },
        { path: 'beer', populate: { path: 'beer_type' } },
        { path: 'beer_serving' },
      ]);
  }

  async findOne(id: string) {
    const bar_beer = await this.barBeerModel
      .findOne({ bar_beer_id: id })
      .select(BAR_BEER_FIELDS)
      .populate(['bar', 'beer', 'beer_serving']);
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
    const barBeer = await this.barBeerModel.findOne({ bar_beer_id: id });
    if (!barBeer) {
      throw new NotFoundException(`Bar Beer with ID ${id} not found`);
    }
    await this.assertCanManageBar(barBeer.bar_id, actor, 'You can only update beer at your own bars');

    if (updateBarBeerDto.beer_serving_id !== undefined) {
      const beerServing = await this.beerServingModel.findOne({
        beer_serving_id: updateBarBeerDto.beer_serving_id,
      });
      if (!beerServing) {
        throw new NotFoundException(
          `Serving type with ID ${updateBarBeerDto.beer_serving_id} not found`,
        );
      }
      barBeer.beer_serving_id = beerServing.beer_serving_id;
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

    await barBeer.save();
    return this.findOne(id);
  }

  async remove(id: string, actor: AuthenticatedRequest['user']) {
    const barBeer = await this.barBeerModel.findOne({ bar_beer_id: id });
    if (!barBeer) {
      throw new NotFoundException(`Bar Beer with ID ${id} not found`);
    }
    await this.assertCanManageBar(barBeer.bar_id, actor, 'You can only delete beer at your own bars');

    const result = await this.barBeerModel.deleteOne({ bar_beer_id: id });
    if (!result.deletedCount) {
      throw new NotFoundException(`Bar Beer with ID ${id} not found`);
    }
    return { deleted: true, bar_beer_id: id };
  }
}
