import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCharacteristicDto } from './dto/create-characteristic.dto';
import { UpdateCharacteristicDto } from './dto/update-characteristic.dto';
import { Characteristic } from './entities/characteristic.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class CharacteristicsService {
  constructor(
    @InjectRepository(Characteristic)
    private readonly characteristicsRepository: Repository<Characteristic>,
  ) { }
  async create(createCharacteristicDto: CreateCharacteristicDto) {
    const characteristic = this.characteristicsRepository.create({
      characteristic_name: createCharacteristicDto.characteristic_name,
    });

    return await this.characteristicsRepository.save(characteristic);
  }


  findAll() {
    return this.characteristicsRepository.find();
  }

  async findOne(id: string) {
    const characteristic = await this.characteristicsRepository.findOne({
      where: { characteristic_id: id },
    });
    return characteristic;
  }

  update(id: number, updateCharacteristicDto: UpdateCharacteristicDto) {
    return `This action updates a #${id} characteristic`;
  }

  remove(id: number) {
    return `This action removes a #${id} characteristic`;
  }
}
