import {
  Injectable, ConflictException, NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateAtmosphereDto } from './dto/create-atmosphere.dto';
import { UpdateAtmosphereDto } from './dto/update-atmosphere.dto';
import { Atmosphere } from './entities/atmosphere.entity';

@Injectable()
export class AtmospheresService {

  constructor(
    @InjectModel(Atmosphere.name)
    private readonly atmosphereModel: Model<Atmosphere>,
  ) { }

  async create(createAtmosphereDto: CreateAtmosphereDto) {
    const existingAtmosphere = await this.atmosphereModel.findOne({
      atmosphere_name: createAtmosphereDto.atmosphere_name,
    });

    if (existingAtmosphere) {
      throw new ConflictException('Atmosphere already exists');
    }

    return this.atmosphereModel.create({
      atmosphere_name: createAtmosphereDto.atmosphere_name,
    });
  }

  async findAll() {
    return this.atmosphereModel.find().select('atmosphere_id atmosphere_name');
  }

  async findOne(id: string) {
    const atmosphere = await this.atmosphereModel.findOne({ atmosphere_id: id });
    if (!atmosphere) {
      throw new NotFoundException(`Atmosphere with ID ${id} not found`);
    }
    return atmosphere;
  }

  update(id: string, updateAtmosphereDto: UpdateAtmosphereDto) {
    return `This action updates a #${id} atmosphere`;
  }

  remove(id: string) {
    return `This action returns a #${id} atmosphere`;
  }
}
