import { Test, TestingModule } from '@nestjs/testing';
import { BeerServingsService } from './beer-servings.service';

describe('BeerServingsService', () => {
  let service: BeerServingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BeerServingsService],
    }).compile();

    service = module.get<BeerServingsService>(BeerServingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
