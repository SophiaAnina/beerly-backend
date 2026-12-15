import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBarDto } from './dto/create-bar.dto';
import { UpdateBarDto } from './dto/update-bar.dto';
import { Bar } from './entities/bar.entity';
import { User } from '../users/entities/user.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { UserRole } from '../user_role_enum';
import type { AuthenticatedRequest } from '../auth/auth.guard';

const BAR_FIELDS =
  'bar_id bar_name bar_address bar_latitude bar_longitude created_by created_at atmosphere_ids characteristic_ids';
const BAR_RELATIONS = ['atmospheres', 'characteristics'];

@Injectable()
export class BarsService {
  constructor(
    @InjectModel(Bar.name)
    private readonly barModel: Model<Bar>,
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
    @InjectModel(Atmosphere.name)
    private readonly atmosphereModel: Model<Atmosphere>,
    @InjectModel(Characteristic.name)
    private readonly characteristicModel: Model<Characteristic>,
  ) { }
  async create(
    createBarDto: CreateBarDto,
    actor: AuthenticatedRequest['user'],
  ) {
    const isAdmin = actor.role === UserRole.ADMIN;

    return this.barModel.create({
      bar_name: createBarDto.bar_name,
      bar_address: createBarDto.bar_address,
      bar_latitude: createBarDto.bar_latitude,
      bar_longitude: createBarDto.bar_longitude,
      created_by: actor.id,
      is_verified: isAdmin,
      verified_at: isAdmin ? new Date() : null,
      deleted_at: null,
    });
  }

  async findAll() {
    return this.barModel
      .find({ deleted_at: null })
      .select(BAR_FIELDS)
      .populate(BAR_RELATIONS);
  }

  async findOne(id: string) {
    const bar = await this.barModel
      .findOne({ bar_id: id, deleted_at: null })
      .select(BAR_FIELDS)
      .populate(BAR_RELATIONS);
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
    const bar = await this.barModel.findOne({ bar_id: id, deleted_at: null });
    if (!bar) throw new NotFoundException(`Bar ${id} not found`);

    if (actor.role === UserRole.USER) {
      if (bar.created_by !== actor.id) {
        throw new ForbiddenException('You can only update your own bars');
      }
    } else {
      const creator = await this.userModel.findOne({ user_id: bar.created_by });
      if (creator?.user_role !== UserRole.ADMIN) {
        throw new ForbiddenException('Admins cannot update user-created bars');
      }
    }

    if (updateBarDto.bar_name !== undefined) bar.bar_name = updateBarDto.bar_name;
    if (updateBarDto.bar_address !== undefined) bar.bar_address = updateBarDto.bar_address;
    if (updateBarDto.bar_latitude !== undefined) bar.bar_latitude = updateBarDto.bar_latitude;
    if (updateBarDto.bar_longitude !== undefined) bar.bar_longitude = updateBarDto.bar_longitude;

    if (updateBarDto.atmosphere_ids) {
      const ids = [...new Set(updateBarDto.atmosphere_ids)];
      const count = await this.atmosphereModel.countDocuments({ atmosphere_id: { $in: ids } });
      if (count !== ids.length)
        throw new NotFoundException('One or more atmosphere_ids do not exist');
      bar.atmosphere_ids = ids;
    }
    if (updateBarDto.characteristic_ids) {
      const ids = [...new Set(updateBarDto.characteristic_ids)];
      const count = await this.characteristicModel.countDocuments({ characteristic_id: { $in: ids } });
      if (count !== ids.length)
        throw new NotFoundException('One or more characteristic_ids do not exist');
      bar.characteristic_ids = ids;
    }

    await bar.save();
    return this.findOne(id);
  }

  async remove(id: string, actor: AuthenticatedRequest['user']) {
    const bar = await this.barModel.findOne({ bar_id: id, deleted_at: null });
    if (!bar) throw new NotFoundException(`Bar ${id} not found`);
    if (actor.role === UserRole.USER && bar.created_by !== actor.id) {
      throw new ForbiddenException('You can only delete your own bars');
    }

    bar.deleted_at = new Date();
    await bar.save();
    return { deleted: true, bar_id: id };
  }
}
