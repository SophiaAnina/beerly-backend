import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCharacteristicDto } from './dto/create-characteristic.dto';
import { UpdateCharacteristicDto } from './dto/update-characteristic.dto';
import { Characteristic } from './entities/characteristic.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bar } from '../bars/entities/bar.entity';

@Injectable()
export class CharacteristicsService {
  constructor(
    @InjectRepository(Characteristic)
    private readonly characteristicsRepository: Repository<Characteristic>,
    @InjectRepository(Bar)
    private readonly barsRepository: Repository<Bar>,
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

  async update(id: string, updateCharacteristicDto: UpdateCharacteristicDto) {
    const characteristic = await this.characteristicsRepository.findOneBy({ characteristic_id: id });
    if (!characteristic) throw new NotFoundException(`Characteristic with ID ${id} not found`);

    Object.assign(characteristic, updateCharacteristicDto);
    return this.characteristicsRepository.save(characteristic);
  }

  async remove(id: string) {
    const characteristic = await this.characteristicsRepository.findOneBy({ characteristic_id: id });
    if (!characteristic) throw new NotFoundException(`Characteristic with ID ${id} not found`);

    const bars = await this.barsRepository
      .createQueryBuilder('bar')
      .innerJoin('bar.characteristics', 'characteristic', 'characteristic.characteristic_id = :id', { id })
      .getCount();
    if (bars) throw new ConflictException('This characteristic is assigned to bars and cannot be deleted');

    await this.characteristicsRepository.remove(characteristic);
    return { deleted: true, characteristic_id: id };
  }
}
