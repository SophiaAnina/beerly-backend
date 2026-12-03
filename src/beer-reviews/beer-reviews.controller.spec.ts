import { Test, TestingModule } from '@nestjs/testing';
import { BeerReviewsController } from './beer-reviews.controller';
import { BeerReviewsService } from './beer-reviews.service';

describe('BeerReviewsController', () => {
  let controller: BeerReviewsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BeerReviewsController],
      providers: [BeerReviewsService],
    }).compile();

    controller = module.get<BeerReviewsController>(BeerReviewsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
