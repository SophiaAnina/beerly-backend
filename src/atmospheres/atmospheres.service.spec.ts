import { Test, TestingModule } from '@nestjs/testing';
import { AtmospheresService } from './atmospheres.service';

describe('AtmospheresService', () => {
  let service: AtmospheresService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AtmospheresService],
    }).compile();

    service = module.get<AtmospheresService>(AtmospheresService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
