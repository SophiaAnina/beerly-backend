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

  update(id: string, updateBarDto: UpdateBarDto) {


  }

  remove(id: string) {
    return `This action removes a #${id} bar`;
  }
}
