import { ForbiddenException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateBeerReviewDto } from './dto/create-beer-review.dto';
import { UpdateBeerReviewDto } from './dto/update-beer-review.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Not } from 'typeorm';
import { BeerReview } from './entities/beer-review.entity';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';
import { User } from '../users/entities/user.entity';
import { Beer } from '../beers/entities/beer.entity';
import { BeerServing } from '../beer-servings/entities/beer-serving.entity';
import { Bar } from '../bars/entities/bar.entity';
import { UserRole } from '../user_role_enum';
import type { AuthenticatedRequest } from '../auth/auth.guard';

@Injectable()
export class BeerReviewsService {
  constructor(
    @InjectRepository(BeerReview) private reviewRepo: Repository<BeerReview>,
    @InjectRepository(BarBeer) private barBeerRepo: Repository<BarBeer>,
    @InjectRepository(BeerFlavor) private beerFlavorRepo: Repository<BeerFlavor>
  ) { }

  // This route now allows users to add a new beer to a bar(bar_beer) with a review. 
  // A review needs to be attached to a beer being offered at a bar—a BarBeer. You can either:
  // Refer to an offering that already exists, using bar_beer_id, or
  // Provide new_bar_beer details so the service can find or create the offering first.
  //  the service creates the review, connects any selected flavors, saves it, and returns it.
  // Request → choose existing or new bar offering
  // → validate related records
  // → create and save review (and flavors)
  // → return saved review with related data

  //  Two input options : 
  //  The user creates a review for existing bar_beer(the bar has the beer already)
  // {
  //   "bar_beer_id": "an-existing-bar-beer-uuid",
  //   "beer_rating": 4,
  //   "beer_comment": "Crisp and refreshing",
  //   "beer_flavor_ids": ["a-flavor-uuid"]
  // }
  // The bar does not have the bar_beer(the beer is not the bar_beer db with the existing bar id)
  // {
  //   "new_bar_beer": {
  //     "bar_id": "a-bar-uuid",
  //     "beer_id": "a-beer-uuid",
  //     "beer_serving_id": "a-serving-uuid",
  //     "bar_beer_size": 40,
  //     "bar_beer_price": 65
  //   },
  //   "beer_rating": 4,
  //   "beer_flavor_ids": []
  // }


  async create(
    createBeerReviewDto: CreateBeerReviewDto, actor: AuthenticatedRequest['user'],) {
    const hasExistingOffering = Boolean(createBeerReviewDto.bar_beer_id);
    const hasNewOffering = Boolean(createBeerReviewDto.new_bar_beer);
    if (hasExistingOffering === hasNewOffering) {
      throw new BadRequestException('Provide either existing bar beer or new bar beer, not both',);

    }
    const savedReview = await this.reviewRepo.manager.transaction(async (manager) => {
      const reviews = manager.getRepository(BeerReview);
      const barBeers = manager.getRepository(BarBeer);
      let barBeer: BarBeer;

      if (createBeerReviewDto.bar_beer_id) {
        const existing = await barBeers.findOneBy({
          bar_beer_id: createBeerReviewDto.bar_beer_id,

        });
        if (!existing) {
          throw new NotFoundException(`Bar beer ${createBeerReviewDto.bar_beer_id} not found`);

        }
        barBeer = existing;
      } else {
        const details = createBeerReviewDto.new_bar_beer;
        if (!details) {
          throw new BadRequestException('New bar beer details are requiered');

        }
        const bar = await manager.getRepository(Bar).findOneBy({
          bar_id: details.bar_id,

        });
        if (!bar) {
          throw new NotFoundException(`Bar ${details.bar_id}not found`);

        }
        if (actor.role === UserRole.USER) {
          const owner = await manager.getRepository(User).findOneBy({
            user_id: bar.created_by,
          });
          if (owner?.user_role !== UserRole.USER) {
            throw new ForbiddenException('Users can only add beers to bars created by themselves and other users');


          }
        }
        const beer = await manager.getRepository(Beer).findOneBy({
          beer_id: details.beer_id,
          beer_is_active: true,
        });
        if (!beer) {
          throw new NotFoundException(`Beer ${details.beer_id} does not exist or is not active `);

        }
        const serving = await manager.getRepository(BeerServing).findOneBy({
          beer_serving_id: details.beer_serving_id,
        });
        if (!serving) {
          throw new NotFoundException(`Beer serving ${details.beer_serving_id} not found`
          );

        }

        const duplicate = await barBeers.findOne({
          where: {
            bar: { bar_id: bar.bar_id },
            beer: { beer_id: beer.beer_id },
            beer_serving: { beer_serving_id: serving.beer_serving_id },
            bar_beer_size: details.bar_beer_size,
          },

        });
        if (duplicate) {
          duplicate.bar_beer_price = details.bar_beer_price;
          duplicate.bar_beer_is_active = true;
          barBeer = await barBeers.save(duplicate);
        } else {
          barBeer = await barBeers.save(
            barBeers.create({
              bar,
              beer,
              beer_serving: serving,
              bar_beer_size: details.bar_beer_size,
              bar_beer_price: details.bar_beer_price,
              bar_beer_is_active: true,
            }),
          );
        }
      }
      const review = reviews.create({
        user: { user_id: actor.id },
        bar_beer: barBeer,
        beer_rating: createBeerReviewDto.beer_rating,
        beer_comment: createBeerReviewDto.beer_comment ?? null,
      });

      if (createBeerReviewDto.beer_flavor_ids.length > 0) {
        const flavors = manager.getRepository(BeerFlavor);
        const found = await flavors.findBy({
          beer_flavor_id: In(createBeerReviewDto.beer_flavor_ids),
        });

        if (found.length !== new Set(createBeerReviewDto.beer_flavor_ids).size) {
          throw new NotFoundException('One or more beer_flavor ids not found');
        }

        review.beer_flavors = found;
      }

      return reviews.save(review);
    });

    return this.findOne(savedReview.beer_review_id);








    // async create(createBeerReviewDto: CreateBeerReviewDto, actor: AuthenticatedRequest['user'],) {
    //   const bar_beer = await this.barBeerRepo.findOneBy({ bar_beer_id: createBeerReviewDto.bar_beer_id });
    //   if (!bar_beer) throw new NotFoundException(`Beer ${createBeerReviewDto.bar_beer_id} not found `);

    //   const review = this.reviewRepo.create({
    //     user: { user_id: userId },
    //     bar_beer,
    //     beer_rating: createBeerReviewDto.beer_rating,
    //     beer_comment: createBeerReviewDto.beer_comment ?? null,
    //   });
    //   if (createBeerReviewDto.beer_flavor_ids.length) {
    //     const found = await this.beerFlavorRepo.findBy({ beer_flavor_id: In(createBeerReviewDto.beer_flavor_ids) });
    //     if (found.length !== new Set(createBeerReviewDto.beer_flavor_ids).size)
    //       throw new NotFoundException('One or more beer_flavor ids not found');
    //     review.beer_flavors = found;
    //   }
    //   const saved = await this.reviewRepo.save(review);
    //   return this.findOne(saved.beer_review_id);

  }

  findAll() {
    return this.reviewRepo.find({
      relations: { bar_beer: true, beer_flavors: true },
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

  async update(
    id: string,
    updateBeerReviewDto: UpdateBeerReviewDto,
    actor: AuthenticatedRequest['user'],
  ) {
    const review = await this.reviewRepo.findOne({
      where: { beer_review_id: id },
      relations: { user: true },
    });
    if (!review) throw new NotFoundException(`BeerReview with ID ${id} not found`);
    if (actor.role === UserRole.USER && review.user.user_id !== actor.id) {
      throw new ForbiddenException('You can only update your own reviews');
    }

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
  async remove(id: string, actor: AuthenticatedRequest['user']) {
    const review = await this.reviewRepo.findOne({
      where: { beer_review_id: id },
      relations: { user: true },
    });
    if (!review) throw new NotFoundException(`BeerReview with ID ${id} not found`);
    if (actor.role === UserRole.USER && review.user.user_id !== actor.id) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    const result = await this.reviewRepo.delete(id);
    if (!result.affected) throw new NotFoundException(`BeerReview with ID ${id} not found`);
    return { deleted: true, beer_review_id: id };
  }

}