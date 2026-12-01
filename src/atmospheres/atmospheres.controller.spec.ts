import { Test, TestingModule } from '@nestjs/testing';
import { AtmospheresController } from './atmospheres.controller';
import { AtmospheresService } from './atmospheres.service';

describe('AtmospheresController', () => {
  let controller: AtmospheresController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AtmospheresController],
      providers: [AtmospheresService],
    }).compile();

    controller = module.get<AtmospheresController>(AtmospheresController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
