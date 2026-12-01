import { Test, TestingModule } from '@nestjs/testing';
import { BeerFlavorsService } from './beer-flavors.service';

describe('BeerFlavorsService', () => {
  let service: BeerFlavorsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BeerFlavorsService],
    }).compile();

    service = module.get<BeerFlavorsService>(BeerFlavorsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
