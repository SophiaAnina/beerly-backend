import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBeerReviewDto } from './dto/create-beer-review.dto';
import { UpdateBeerReviewDto } from './dto/update-beer-review.dto';
import { BeerReview } from './entities/beer-review.entity';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';
import { UserRole } from '../user_role_enum';
import type { AuthenticatedRequest } from '../auth/auth.guard';

@Injectable()
export class BeerReviewsService {
  constructor(
    @InjectModel(BeerReview.name) private readonly reviewModel: Model<BeerReview>,
    @InjectModel(BarBeer.name) private readonly barBeerModel: Model<BarBeer>,
    @InjectModel(BeerFlavor.name) private readonly beerFlavorModel: Model<BeerFlavor>,
  ) { }

  async create(createBeerReviewDto: CreateBeerReviewDto, userId: string) {
    const bar_beer = await this.barBeerModel.findOne({ bar_beer_id: createBeerReviewDto.bar_beer_id });
    if (!bar_beer) throw new NotFoundException(`Beer ${createBeerReviewDto.bar_beer_id} not found `);

    let flavorIds: string[] = [];
    if (createBeerReviewDto.beer_flavor_ids.length) {
      flavorIds = [...new Set(createBeerReviewDto.beer_flavor_ids)];
      const count = await this.beerFlavorModel.countDocuments({ beer_flavor_id: { $in: flavorIds } });
      if (count !== flavorIds.length)
        throw new NotFoundException('One or more beer_flavor ids not found');
    }

    const saved = await this.reviewModel.create({
      user_id: userId,
      bar_beer_id: bar_beer.bar_beer_id,
      beer_rating: createBeerReviewDto.beer_rating,
      beer_comment: createBeerReviewDto.beer_comment ?? null,
      beer_flavor_ids: flavorIds,
    });
    return this.findOne(saved.beer_review_id);
  }

  findAll() {
    return this.reviewModel
      .find()
      .populate(['bar_beer', 'beer_flavors'])
      .sort({ beer_review_created: -1 });
  }

  findByBeerFlavor(beerFlavorId: string) {
    return this.reviewModel
      .find({ beer_flavor_ids: beerFlavorId })
      .populate('bar_beer')
      .sort({ beer_review_created: -1 });
  }

  findOne(id: string) {
    return this.reviewModel
      .findOne({ beer_review_id: id })
      .populate(['bar_beer', 'beer_flavors']);
  }

  async update(
    id: string,
    updateBeerReviewDto: UpdateBeerReviewDto,
    actor: AuthenticatedRequest['user'],
  ) {
    const review = await this.reviewModel.findOne({ beer_review_id: id }).select('+user_id');
    if (!review) throw new NotFoundException(`BeerReview with ID ${id} not found`);
    if (actor.role === UserRole.USER && review.user_id !== actor.id) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    if (updateBeerReviewDto.beer_rating !== undefined) review.beer_rating = updateBeerReviewDto.beer_rating;
    if (updateBeerReviewDto.beer_comment !== undefined) review.beer_comment = updateBeerReviewDto.beer_comment;

    if (updateBeerReviewDto.beer_flavor_ids) {
      const ids = [...new Set(updateBeerReviewDto.beer_flavor_ids)];
      const count = await this.beerFlavorModel.countDocuments({ beer_flavor_id: { $in: ids } });
      if (count !== ids.length)
        throw new NotFoundException('One or more beer_flavor ids not found');
      review.beer_flavor_ids = ids;
    }
    await review.save();
    return this.findOne(id);
  }

  async remove(id: string, actor: AuthenticatedRequest['user']) {
    const review = await this.reviewModel.findOne({ beer_review_id: id }).select('+user_id');
    if (!review) throw new NotFoundException(`BeerReview with ID ${id} not found`);
    if (actor.role === UserRole.USER && review.user_id !== actor.id) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    const result = await this.reviewModel.deleteOne({ beer_review_id: id });
    if (!result.deletedCount) throw new NotFoundException(`BeerReview with ID ${id} not found`);
    return { deleted: true, beer_review_id: id };
  }
}
