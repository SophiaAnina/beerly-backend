import { Injectable, NotFoundException, } from '@nestjs/common';
import { CreateBarReviewDto } from './dto/create-bar-review.dto';
import { UpdateBarReviewDto } from './dto/update-bar-review.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { BarReview } from './entities/bar-review.entity';
import { Bar } from '../bars/entities/bar.entity';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';


@Injectable()
export class BarReviewsService {
  constructor(
    // Todo : check what kind of repo to use? (private or readonly)
    @InjectRepository(BarReview) private readonly reviewRepo: Repository<BarReview>,
    @InjectRepository(Bar) private readonly barRepo: Repository<Bar>,
    @InjectRepository(Atmosphere) private readonly atmosphereRepo: Repository<Atmosphere>,
    @InjectRepository(Characteristic) private readonly characteristicRepo: Repository<Characteristic>,

  ) { }

  async create(createBarReviewDto: CreateBarReviewDto, userId: string) {
    const bar = await this.barRepo.findOneBy({ bar_id: createBarReviewDto.bar_id });
    if (!bar) throw new NotFoundException(`Bar  ${createBarReviewDto.bar_id} not found`);

    const review = this.reviewRepo.create({
      user: { user_id: userId },
      bar,
      bar_rating: createBarReviewDto.bar_rating,
      bar_comment: createBarReviewDto.bar_comment ?? null,
    });
    if (createBarReviewDto.atmosphere_ids.length) {
      const found = await this.atmosphereRepo.findBy({ atmosphere_id: In(createBarReviewDto.atmosphere_ids) });
      if (found.length !== new Set(createBarReviewDto.atmosphere_ids).size)
        throw new NotFoundException('One or more atmosphere_ids do not exist');
      review.atmospheres = found;
    }

    if (createBarReviewDto.characteristic_ids?.length) {
      const found = await this.characteristicRepo.findBy({ characteristic_id: In(createBarReviewDto.characteristic_ids) });
      if (found.length !== new Set(createBarReviewDto.characteristic_ids).size)
        throw new NotFoundException('One or more characteristic_ids do not exist');
      review.characteristics = found;
    }
    const saved = await this.reviewRepo.save(review);
    return this.findOne(saved.bar_review_id);
  }
  findOne(id: string) {
    return this.reviewRepo.findOne({
      where: { bar_review_id: id },
      relations: { atmospheres: true, characteristics: true, bar: true },

    });

  }

  findByUser(userId: string) {
    return this.reviewRepo.find({
      where: { user: { user_id: userId } },
      relations: { atmospheres: true, characteristics: true, bar: true },
      order: { bar_review_created: 'DESC' },
    });
  }

  findByBar(barId: string) {
    return this.reviewRepo.find({
      where: { bar: { bar_id: barId } },
      relations: { atmospheres: true, characteristics: true },
      order: { bar_review_created: 'DESC' },
    });
  }

  findByRating(barRating: number) {
    return this.reviewRepo.find({
      where: { bar_rating: barRating },
      relations: { atmospheres: true, characteristics: true },
      order: { bar_review_created: 'DESC' },
    });

  }

  findAll() {
    return this.reviewRepo.find({
      relations: { atmospheres: true, characteristics: true, bar: true },
      order: { bar_review_created: 'DESC' },
    });
  }

  update(id: string, updateBarReviewDto: UpdateBarReviewDto) {
    return `This action updates a #${id} barReview`;
  }

  remove(id: string) {
    return `This action removes a #${id} barReview`;
  }
}
