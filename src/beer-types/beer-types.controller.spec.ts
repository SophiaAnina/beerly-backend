import { Test, TestingModule } from '@nestjs/testing';
import { BeerTypesController } from './beer-types.controller';
import { BeerTypesService } from './beer-types.service';

describe('BeerTypesController', () => {
  let controller: BeerTypesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BeerTypesController],
      providers: [BeerTypesService],
    }).compile();

    controller = module.get<BeerTypesController>(BeerTypesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
