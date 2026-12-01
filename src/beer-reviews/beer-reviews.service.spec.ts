import { Test, TestingModule } from '@nestjs/testing';
import { BeerReviewsService } from './beer-reviews.service';

describe('BeerReviewsService', () => {
  let service: BeerReviewsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BeerReviewsService],
    }).compile();

    service = module.get<BeerReviewsService>(BeerReviewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
