import { Test, TestingModule } from '@nestjs/testing';
import { BeerServingsController } from './beer-servings.controller';
import { BeerServingsService } from './beer-servings.service';

describe('BeerServingsController', () => {
  let controller: BeerServingsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BeerServingsController],
      providers: [BeerServingsService],
    }).compile();

    controller = module.get<BeerServingsController>(BeerServingsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
