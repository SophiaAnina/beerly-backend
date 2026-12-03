import { Test, TestingModule } from '@nestjs/testing';
import { BarReviewsService } from './bar-reviews.service';

describe('BarReviewsService', () => {
  let service: BarReviewsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BarReviewsService],
    }).compile();

    service = module.get<BarReviewsService>(BarReviewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
