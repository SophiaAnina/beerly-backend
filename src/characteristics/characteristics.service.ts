import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateCharacteristicDto } from './dto/create-characteristic.dto';
import { UpdateCharacteristicDto } from './dto/update-characteristic.dto';
import { Characteristic } from './entities/characteristic.entity';

@Injectable()
export class CharacteristicsService {
  constructor(
    @InjectModel(Characteristic.name)
    private readonly characteristicModel: Model<Characteristic>,
  ) { }
  async create(createCharacteristicDto: CreateCharacteristicDto) {
    return await this.characteristicModel.create({
      characteristic_name: createCharacteristicDto.characteristic_name,
    });
  }

  findAll() {
    return this.characteristicModel.find();
  }

  async findOne(id: string) {
    return this.characteristicModel.findOne({ characteristic_id: id });
  }

  update(id: string, updateCharacteristicDto: UpdateCharacteristicDto) {
    return `This action updates a #${id} characteristic`;
  }

  remove(id: string) {
    return `This action removes a #${id} characteristic`;
  }
}
