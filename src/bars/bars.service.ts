import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateBarDto } from './dto/create-bar.dto';
import { UpdateBarDto } from './dto/update-bar.dto';
import { In, IsNull, Repository } from 'typeorm';
import { Bar } from './entities/bar.entity';
import { User } from '../users/entities/user.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { Beer } from '../beers/entities/beer.entity';
import { BeerServing } from '../beer-servings/entities/beer-serving.entity';
import { UserRole } from '../user_role_enum';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';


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
  async create(
    createBarDto: CreateBarDto,
    actor: AuthenticatedRequest['user'],
  ): Promise<Bar> {
    const isAdmin = actor.role === UserRole.ADMIN;

    return this.barsRepository.manager.transaction(async (manager) => {
      const bars = manager.getRepository(Bar);
      const barBeers = manager.getRepository(BarBeer);
      const beers = manager.getRepository(Beer);
      const servings = manager.getRepository(BeerServing);

      const savedBar = await bars.save(
        bars.create({
          bar_name: createBarDto.bar_name,
          bar_address: createBarDto.bar_address,
          bar_latitude: createBarDto.bar_latitude,
          bar_longitude: createBarDto.bar_longitude,
          created_by: actor.id,
          created_at: new Date(),
          is_verified: isAdmin,
          verified_at: isAdmin ? new Date() : null,
          deleted_at: null,
        }),
      );
      const savedOfferings: BarBeer[] = [];
      for (const offering of createBarDto.bar_beers ?? []) {
        const beer = await beers.findOneBy({ beer_id: offering.beer_id });
        if (!beer) {
          throw new NotFoundException(`Beer ${offering.beer_id} not found`);
        }
        const serving = await servings.findOneBy({
          beer_serving_id: offering.beer_serving_id,
        });
        if (!serving) {
          throw new NotFoundException(`Serving ${offering.beer_serving_id} not found `,);


        }
        savedOfferings.push(
          await barBeers.save(
            barBeers.create({
              bar: savedBar,
              beer,
              beer_serving: serving,
              bar_beer_size: offering.bar_beer_size,
              bar_beer_price: offering.bar_beer_price,
              bar_beer_is_active: true,
            }),
          ),
        );
      }
      return { ...savedBar, bar_beer: savedOfferings };

    });



    //   const bar = this.barsRepository.create({
    //     bar_name: createBarDto.bar_name,
    //     bar_address: createBarDto.bar_address,
    //     bar_latitude: createBarDto.bar_latitude,
    //     bar_longitude: createBarDto.bar_longitude,
    //     created_by: actor.id,
    //     created_at: new Date(),
    //     is_verified: isAdmin,
    //     verified_at: isAdmin ? new Date() : null,
    //     deleted_at: null,
    //   });
    //   const savedBar = await this.barsRepository.save(bar);
    //   return savedBar;

  }



  async findAll(): Promise<Bar[]> {
    return this.barsRepository.find({
      where: { deleted_at: IsNull() },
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

  async findAdminManageable(): Promise<Bar[]> {
    const bars = await this.barsRepository.find({
      where: { deleted_at: IsNull() },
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
    if (!bars.length) return [];

    const adminCreators = await this.usersRepository.find({
      where: { user_id: In([...new Set(bars.map((bar) => bar.created_by))]), user_role: UserRole.ADMIN },
      select: { user_id: true },
    });
    const adminCreatorIds = new Set(adminCreators.map((user) => user.user_id));
    return bars.filter((bar) => adminCreatorIds.has(bar.created_by));
  }

  async findOne(id: string) {
    const bar = await this.barsRepository.findOne({
      where: { bar_id: id, deleted_at: IsNull() },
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

  async update(
    id: string,
    updateBarDto: UpdateBarDto,
    actor: AuthenticatedRequest['user'],
  ) {
    const bar = await this.barsRepository.findOneBy({ bar_id: id, deleted_at: IsNull() });
    if (!bar) throw new NotFoundException(`Bar ${id} not found`);

    if (actor.role === UserRole.USER) {
      if (bar.created_by !== actor.id) {
        throw new ForbiddenException('You can only update your own bars');
      }
    } else {
      const creator = await this.usersRepository.findOneBy({
        user_id: bar.created_by,
      });
      if (creator?.user_role !== UserRole.ADMIN) {
        throw new ForbiddenException('Admins cannot update user-created bars');
      }
    }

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

  async remove(id: string, actor: AuthenticatedRequest['user']) {
    const bar = await this.barsRepository.findOneBy({ bar_id: id, deleted_at: IsNull() });
    if (!bar) throw new NotFoundException(`Bar ${id} not found`);

    if (actor.role === UserRole.USER) {
      if (bar.created_by !== actor.id) {
        throw new ForbiddenException('You can only delete your own bars');
      }
    } else {
      const creator = await this.usersRepository.findOneBy({ user_id: bar.created_by });
      if (creator?.user_role !== UserRole.ADMIN) {
        throw new ForbiddenException('Admins cannot delete user-created bars');
      }
    }

    const result = await this.barsRepository.softDelete(id);
    if (!result.affected) throw new NotFoundException(`Bar ${id} not found`);
    return { deleted: true, bar_id: id };
  }
}
