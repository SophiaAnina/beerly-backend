import { Test, TestingModule } from '@nestjs/testing';
import { BeerFlavorsController } from './beer-flavors.controller';
import { BeerFlavorsService } from './beer-flavors.service';

describe('BeerFlavorsController', () => {
  let controller: BeerFlavorsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BeerFlavorsController],
      providers: [BeerFlavorsService],
    }).compile();

    controller = module.get<BeerFlavorsController>(BeerFlavorsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
