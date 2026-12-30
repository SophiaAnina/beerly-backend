import {
  Injectable, ConflictException, NotFoundException,
} from '@nestjs/common';
import { CreateAtmosphereDto } from './dto/create-atmosphere.dto';
import { UpdateAtmosphereDto } from './dto/update-atmosphere.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Atmosphere } from './entities/atmosphere.entity';
import { Bar } from '../bars/entities/bar.entity';

@Injectable()
export class AtmospheresService {

  constructor(
    @InjectRepository(Atmosphere)
    private readonly atmospheresRepository: Repository<Atmosphere>,
    @InjectRepository(Bar)
    private readonly barsRepository: Repository<Bar>,
  ) { }

  async create(createAtmosphereDto: CreateAtmosphereDto): Promise<Atmosphere> {

    const existingAtmosphere =
      await this.atmospheresRepository.findOneBy({
        atmosphere_name: createAtmosphereDto.atmosphere_name,
      });

    if (existingAtmosphere) {
      throw new ConflictException('Atmosphere already exists');
    }

    const atmosphere = this.atmospheresRepository.create(createAtmosphereDto);

    return this.atmospheresRepository.save(atmosphere);
  }


  async findAll(): Promise<Atmosphere[]> {
    return this.atmospheresRepository.find({
      select: {
        atmosphere_id: true,
        atmosphere_name: true,

      },
    });
  }

  async findOne(id: string) {
    const atmosphere = await this.atmospheresRepository.findOneBy({ atmosphere_id: id });
    if (!atmosphere) {
      throw new NotFoundException(`Atmosphere with ID ${id} not found`);
    }
    return atmosphere;
  }



  async update(id: string, updateAtmosphereDto: UpdateAtmosphereDto) {
    const atmosphere = await this.findOne(id);
    Object.assign(atmosphere, updateAtmosphereDto);
    return this.atmospheresRepository.save(atmosphere);
  }

  async remove(id: string) {
    const atmosphere = await this.findOne(id);
    const bars = await this.barsRepository
      .createQueryBuilder('bar')
      .innerJoin('bar.atmospheres', 'atmosphere', 'atmosphere.atmosphere_id = :id', { id })
      .getCount();
    if (bars) throw new ConflictException('This atmosphere is assigned to bars and cannot be deleted');

    await this.atmospheresRepository.remove(atmosphere);
    return { deleted: true, atmosphere_id: id };
  }
}
