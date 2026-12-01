import { Test, TestingModule } from '@nestjs/testing';
import { BeerTypesService } from './beer-types.service';

describe('BeerTypesService', () => {
  let service: BeerTypesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BeerTypesService],
    }).compile();

    service = module.get<BeerTypesService>(BeerTypesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
