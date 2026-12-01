import { Test, TestingModule } from '@nestjs/testing';
import { BarReviewsController } from './bar-reviews.controller';
import { BarReviewsService } from './bar-reviews.service';

describe('BarReviewsController', () => {
  let controller: BarReviewsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BarReviewsController],
      providers: [BarReviewsService],
    }).compile();

    controller = module.get<BarReviewsController>(BarReviewsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
