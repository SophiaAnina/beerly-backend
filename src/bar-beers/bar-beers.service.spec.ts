import { Test, TestingModule } from '@nestjs/testing';
import { BarBeersService } from './bar-beers.service';

describe('BarBeersService', () => {
  let service: BarBeersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BarBeersService],
    }).compile();

    service = module.get<BarBeersService>(BarBeersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
