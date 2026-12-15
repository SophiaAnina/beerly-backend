import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBarReviewDto } from './dto/create-bar-review.dto';
import { UpdateBarReviewDto } from './dto/update-bar-review.dto';
import { BarReview } from './entities/bar-review.entity';
import { Bar } from '../bars/entities/bar.entity';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';
import { UserRole } from '../user_role_enum';
import type { AuthenticatedRequest } from '../auth/auth.guard';

const REVIEW_RELATIONS = ['atmospheres', 'characteristics'];

@Injectable()
export class BarReviewsService {
  constructor(
    @InjectModel(BarReview.name) private readonly reviewModel: Model<BarReview>,
    @InjectModel(Bar.name) private readonly barModel: Model<Bar>,
    @InjectModel(Atmosphere.name) private readonly atmosphereModel: Model<Atmosphere>,
    @InjectModel(Characteristic.name) private readonly characteristicModel: Model<Characteristic>,
  ) { }

  async create(createBarReviewDto: CreateBarReviewDto, userId: string) {
    const bar = await this.barModel.findOne({ bar_id: createBarReviewDto.bar_id, deleted_at: null });
    if (!bar) throw new NotFoundException(`Bar  ${createBarReviewDto.bar_id} not found`);

    let atmosphereIds: string[] = [];
    if (createBarReviewDto.atmosphere_ids.length) {
      atmosphereIds = [...new Set(createBarReviewDto.atmosphere_ids)];
      const count = await this.atmosphereModel.countDocuments({ atmosphere_id: { $in: atmosphereIds } });
      if (count !== atmosphereIds.length)
        throw new NotFoundException('One or more atmosphere_ids do not exist');
    }

    let characteristicIds: string[] = [];
    if (createBarReviewDto.characteristic_ids?.length) {
      characteristicIds = [...new Set(createBarReviewDto.characteristic_ids)];
      const count = await this.characteristicModel.countDocuments({ characteristic_id: { $in: characteristicIds } });
      if (count !== characteristicIds.length)
        throw new NotFoundException('One or more characteristic_ids do not exist');
    }

    const saved = await this.reviewModel.create({
      user_id: userId,
      bar_id: bar.bar_id,
      bar_rating: createBarReviewDto.bar_rating,
      bar_comment: createBarReviewDto.bar_comment ?? null,
      atmosphere_ids: atmosphereIds,
      characteristic_ids: characteristicIds,
    });
    return this.findOne(saved.bar_review_id);
  }

  findOne(id: string) {
    return this.reviewModel
      .findOne({ bar_review_id: id })
      .populate([...REVIEW_RELATIONS, 'bar']);
  }

  findByBar(barId: string) {
    return this.reviewModel
      .find({ bar_id: barId })
      .populate(REVIEW_RELATIONS)
      .sort({ bar_review_created: -1 });
  }

  findByRating(barRating: number) {
    return this.reviewModel
      .find({ bar_rating: barRating })
      .populate(REVIEW_RELATIONS)
      .sort({ bar_review_created: -1 });
  }

  findAll() {
    return this.reviewModel
      .find()
      .populate([...REVIEW_RELATIONS, 'bar'])
      .sort({ bar_review_created: -1 });
  }

  async update(
    id: string,
    updateBarReviewDto: UpdateBarReviewDto,
    actor: AuthenticatedRequest['user'],
  ) {
    const review = await this.reviewModel.findOne({ bar_review_id: id }).select('+user_id');
    if (!review) throw new NotFoundException(`BarReview ${id} not found`);
    if (actor.role === UserRole.USER && review.user_id !== actor.id) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    if (updateBarReviewDto.bar_rating !== undefined) review.bar_rating = updateBarReviewDto.bar_rating;
    if (updateBarReviewDto.bar_comment !== undefined) review.bar_comment = updateBarReviewDto.bar_comment;

    if (updateBarReviewDto.atmosphere_ids) {
      const ids = [...new Set(updateBarReviewDto.atmosphere_ids)];
      const count = await this.atmosphereModel.countDocuments({ atmosphere_id: { $in: ids } });
      if (count !== ids.length)
        throw new NotFoundException('One or more atmosphere_ids do not exist');
      review.atmosphere_ids = ids;
    }
    if (updateBarReviewDto.characteristic_ids) {
      const ids = [...new Set(updateBarReviewDto.characteristic_ids)];
      const count = await this.characteristicModel.countDocuments({ characteristic_id: { $in: ids } });
      if (count !== ids.length)
        throw new NotFoundException('One or more characteristic_ids do not exist');
      review.characteristic_ids = ids;
    }

    await review.save();
    return this.findOne(id);
  }

  async remove(id: string, actor: AuthenticatedRequest['user']) {
    const review = await this.reviewModel.findOne({ bar_review_id: id }).select('+user_id');
    if (!review) throw new NotFoundException(`BarReview ${id} not found`);
    if (actor.role === UserRole.USER && review.user_id !== actor.id) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    const result = await this.reviewModel.deleteOne({ bar_review_id: id });
    if (!result.deletedCount) throw new NotFoundException(`BarReview with ID ${id} not found`);
    return { deleted: true, bar_review_id: id };
  }
}
