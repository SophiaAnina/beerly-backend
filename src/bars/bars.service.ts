import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateBarDto } from './dto/create-bar.dto';
import { UpdateBarDto } from './dto/update-bar.dto';
import { In, Repository } from 'typeorm';
import { Bar } from './entities/bar.entity';
import { User } from '../users/entities/user.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';

@Injectable()
export class BarsService {
  constructor(
    @InjectRepository(Bar)
    private readonly barsRepository: Repository<Bar>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Atmosphere)
    private readonly atmosphereRepo: Repository<Atmosphere>,
    @InjectRepository(Characteristic)
    private readonly characteristicRepo: Repository<Characteristic>,
  ) { }
  async create(createBarDto: CreateBarDto): Promise<Bar> {

    const bar = this.barsRepository.create({
      bar_name: createBarDto.bar_name,
      bar_address: createBarDto.bar_address,
      bar_latitude: createBarDto.bar_latitude,
      bar_longitude: createBarDto.bar_longitude,
      created_by: createBarDto.created_by,
      created_at: new Date(),
      is_verified: false,
      verified_at: null,
      deleted_at: null,
    });

    if (createBarDto.atmosphere_ids.length) {
      const found = await this.atmosphereRepo.findBy({ atmosphere_id: In(createBarDto.atmosphere_ids) });
      if (found.length !== new Set(createBarDto.atmosphere_ids).size)
        throw new NotFoundException('One or more atmosphere id s do not exist');
      bar.atmospheres = found;
    }
    if (createBarDto.characteristic_ids.length) {
      const found = await this.characteristicRepo.findBy({ characteristic_id: In(createBarDto.characteristic_ids) });
      if (found.length !== new Set(createBarDto.characteristic_ids).size)
        throw new NotFoundException('One or more characteristic_ids do not exist');
      bar.characteristics = found;
    }
    const savedBar = await this.barsRepository.save(bar);
    return savedBar;

  }



  async findAll(): Promise<Bar[]> {
    return this.barsRepository.find({
      select: {
        bar_id: true,
        bar_name: true,
        bar_address: true,
        bar_latitude: true,
        bar_longitude: true,
        created_by: true,
        created_at: true,
      },
      relations: { atmospheres: true, characteristics: true },
    });
  }








  async findOne(id: string) {
    const bar = await this.barsRepository.findOne({
      where: { bar_id: id },
      select: {
        bar_id: true,
        bar_name: true,
        bar_address: true,
        bar_latitude: true,
        bar_longitude: true,
        created_by: true,
        created_at: true,
      },
      relations: { atmospheres: true, characteristics: true }

    });
    if (!bar) {
      throw new NotFoundException(`Bar with ID ${id} not found`);
    }
    return bar;
  }

  async update(id: string, updateBarDto: UpdateBarDto) {
    const bar = await this.barsRepository.findOneBy({ bar_id: id });
    if (!bar) throw new NotFoundException(`Bar ${id} not found`);

    if (updateBarDto.bar_name !== undefined) bar.bar_name = updateBarDto.bar_name;
    if (updateBarDto.bar_address !== undefined) bar.bar_address = updateBarDto.bar_address;
    if (updateBarDto.bar_latitude !== undefined) bar.bar_latitude = updateBarDto.bar_latitude;
    if (updateBarDto.bar_longitude !== undefined) bar.bar_longitude = updateBarDto.bar_longitude;

    if (updateBarDto.atmosphere_ids) {
      const found = await this.atmosphereRepo.findBy({ atmosphere_id: In(updateBarDto.atmosphere_ids) });
      if (found.length !== new Set(updateBarDto.atmosphere_ids).size)
        throw new NotFoundException('One or more atmosphere_ids do not exist');
      bar.atmospheres = found;
    }
    if (updateBarDto.characteristic_ids) {
      const found = await this.characteristicRepo.findBy({ characteristic_id: In(updateBarDto.characteristic_ids) });
      if (found.length !== new Set(updateBarDto.characteristic_ids).size)
        throw new NotFoundException('One or more characteristic_ids do not exist');
      bar.characteristics = found;
    }

    await this.barsRepository.save(bar);
    return this.findOne(id);
  }

  async remove(id: string) {
    const result = await this.barsRepository.softDelete(id);
    if (!result.affected) throw new NotFoundException(`Bar ${id} not found`);
    return { deleted: true, bar_id: id };
  }
}
