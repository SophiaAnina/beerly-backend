import {
  Injectable, ConflictException, NotFoundException,
} from '@nestjs/common';
import { CreateAtmosphereDto } from './dto/create-atmosphere.dto';
import { UpdateAtmosphereDto } from './dto/update-atmosphere.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Atmosphere } from './entities/atmosphere.entity';

@Injectable()
export class AtmospheresService {

  constructor(
    @InjectRepository(Atmosphere)
    private readonly atmospheresRepository: Repository<Atmosphere>,
  ) { }

  async create(createAtmosphereDto: CreateAtmosphereDto): Promise<Atmosphere> {

    const existingAtmosphere =
      await this.atmospheresRepository.findOneBy({
        atmosphere_name: createAtmosphereDto.atmosphere_name,
      });

    if (existingAtmosphere) {
      throw new ConflictException('Atmosphere already exists');
    }

    const atmosphere = await this.atmospheresRepository.create(createAtmosphereDto);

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



  update(id: number, updateAtmosphereDto: UpdateAtmosphereDto) {
    return `This action updates a #${id} atmosphere`;
  }

  remove(id: number) {
    return `This action returns a #${id} atmosphere`;
  }






}
