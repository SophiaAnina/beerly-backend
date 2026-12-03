import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBeerReviewDto } from './dto/create-beer-review.dto';
import { UpdateBeerReviewDto } from './dto/update-beer-review.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { BeerReview } from './entities/beer-review.entity';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';

@Injectable()
export class BeerReviewsService {
  constructor(
    @InjectRepository(BeerReview) private reviewRepo: Repository<BeerReview>,
    @InjectRepository(BarBeer) private barBeerRepo: Repository<BarBeer>,
    @InjectRepository(BeerFlavor) private beerFlavorRepo: Repository<BeerFlavor>
  ) { }
  async create(createBeerReviewDto: CreateBeerReviewDto, userId: string) {
    const bar_beer = await this.barBeerRepo.findOneBy({ bar_beer_id: createBeerReviewDto.bar_beer_id });
    if (!bar_beer) throw new NotFoundException(`Beer ${createBeerReviewDto.bar_beer_id} not found `);

    const review = this.reviewRepo.create({
      user: { user_id: userId },
      bar_beer,
      beer_rating: createBeerReviewDto.beer_rating,
      beer_comment: createBeerReviewDto.beer_comment ?? null,
    });
    if (createBeerReviewDto.beer_flavor_ids.length) {
      const found = await this.beerFlavorRepo.findBy({ beer_flavor_id: In(createBeerReviewDto.beer_flavor_ids) });
      if (found.length !== new Set(createBeerReviewDto.beer_flavor_ids).size)
        throw new NotFoundException('One or more beer_flavor ids not found');
      review.beer_flavors = found;
    }
    const saved = await this.reviewRepo.save(review);
    return this.findOne(saved.beer_review_id);

  }

  findAll() {
    return this.reviewRepo.find({
      relations: { bar_beer: true, beer_flavors: true },
      order: { beer_review_created: 'DESC' },
    });
  }


  findByUser(userId: string) {
    return this.reviewRepo.find({
      where: { user: { user_id: userId } },
      relations: { bar_beer: { bar: true, beer: true }, beer_flavors: true },
      order: { beer_review_created: 'DESC' },
    });
  }

  findByBeerFlavor(beerFlavorId: string) {
    return this.reviewRepo.find({
      where: { beer_flavors: { beer_flavor_id: beerFlavorId } },
      relations: { bar_beer: true },
      order: { beer_review_created: 'DESC' }
    })
  }


  findOne(id: string) {
    return this.reviewRepo.findOne({
      where: { beer_review_id: id },
      relations: { bar_beer: true, beer_flavors: true },
    });
  }

  async update(id: string, updateBeerReviewDto: UpdateBeerReviewDto) {
    const review = await this.reviewRepo.findOneBy({ beer_review_id: id });
    if (!review) throw new NotFoundException(`BeerReview with ID ${id} not found`);

    if (updateBeerReviewDto.beer_rating !== undefined) review.beer_rating = updateBeerReviewDto.beer_rating;
    if (updateBeerReviewDto.beer_comment !== undefined) review.beer_comment = updateBeerReviewDto.beer_comment;

    if (updateBeerReviewDto.beer_flavor_ids) {
      const found = await this.beerFlavorRepo.findBy({ beer_flavor_id: In(updateBeerReviewDto.beer_flavor_ids) });
      if (found.length !== new Set(updateBeerReviewDto.beer_flavor_ids).size)
        throw new NotFoundException('One or more beer_flavor ids not found');
      review.beer_flavors = found;
    }
    await this.reviewRepo.save(review);
    return this.findOne(id);
  }
  async remove(id: string) {
    const review = await this.reviewRepo.delete(id);
    if (!review) throw new NotFoundException(`BeerReview with ID ${id} not found`);
    return { deleted: true, beer_review_id: id };

  }
}
