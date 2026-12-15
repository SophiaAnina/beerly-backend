import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBeerDto } from './dto/create-beer.dto';
import { UpdateBeerDto } from './dto/update-beer.dto';
import { Beer } from './entities/beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';
import { Brewery } from '../breweries/entities/brewery.entity';
import { BeerType } from '../beer-types/entities/beer-type.entity';

const BEER_FIELDS = 'beer_id beer_name beer_abv beer_is_active beer_flavor_id brewery_id beer_type_id';
const BEER_RELATIONS = ['beer_flavor', 'brewery', 'beer_type'];

@Injectable()
export class BeersService {
  constructor(
    @InjectModel(Beer.name)
    private readonly beerModel: Model<Beer>,
    @InjectModel(BeerFlavor.name)
    private readonly beerFlavorModel: Model<BeerFlavor>,
    @InjectModel(Brewery.name)
    private readonly breweryModel: Model<Brewery>,
    @InjectModel(BeerType.name)
    private readonly beerTypeModel: Model<BeerType>,
  ) { }

  async create(createBeerDto: CreateBeerDto) {
    const brewery = await this.breweryModel.findOne({
      brewery_id: createBeerDto.brewery_id,
    });
    if (!brewery) {
      throw new NotFoundException(`Brewery with ID ${createBeerDto.brewery_id} not found`);
    }

    const beerFlavor = await this.beerFlavorModel.findOne({
      beer_flavor_id: createBeerDto.beer_flavor_id,
    });
    if (!beerFlavor) {
      throw new NotFoundException(`Beer flavor with ID ${createBeerDto.beer_flavor_id} not found`);
    }

    const beerType = await this.beerTypeModel.findOne({
      beer_type_id: createBeerDto.beer_type_id,
    });
    if (!beerType) {
      throw new NotFoundException(`Beer type with ID ${createBeerDto.beer_type_id} not found`,);
    }

    const savedBeer = await this.beerModel.create({
      beer_name: createBeerDto.beer_name,
      beer_abv: createBeerDto.beer_abv,
      beer_flavor_id: beerFlavor.beer_flavor_id,
      beer_type_id: beerType.beer_type_id,
      brewery_id: brewery.brewery_id,
      beer_is_active: createBeerDto.beer_is_active,
    });
    return savedBeer;
  }


  async findAll() {
    return this.beerModel.find().select(BEER_FIELDS).populate(BEER_RELATIONS);
  }

  async findOne(id: string) {
    const beer = await this.beerModel
      .findOne({ beer_id: id })
      .select(BEER_FIELDS)
      .populate(BEER_RELATIONS);
    if (!beer) {
      throw new NotFoundException(`Beer with ID ${id} not found`);
    }
    return beer;
  }


  update(id: string, updateBeerDto: UpdateBeerDto) {
    return `This action updates a #${id} beer`;
  };

  remove(id: string) {
    return `This action removes a #${id} beer`;
  }
}
