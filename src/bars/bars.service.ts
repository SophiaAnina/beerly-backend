import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateBarDto } from './dto/create-bar.dto';
import { UpdateBarDto } from './dto/update-bar.dto';
import { In, IsNull, Repository } from 'typeorm';
import { SearchBarsDto } from './dto/search-bars.dto';
import { Bar } from './entities/bar.entity';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';
import { User } from '../users/entities/user.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';

export type BarWithPriceRange = Bar & {
  min_beer_price: number | null;
  max_beer_price: number | null;
};

@Injectable()
export class BarsService {
  constructor(
    @InjectRepository(Bar)
    private readonly barsRepository: Repository<Bar>,
    @InjectRepository(BarBeer)
    private readonly barBeersRepository: Repository<BarBeer>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Atmosphere)
    private readonly atmosphereRepo: Repository<Atmosphere>,
    @InjectRepository(Characteristic)
    private readonly characteristicRepo: Repository<Characteristic>,
  ) { }
  async create(createBarDto: CreateBarDto, userId: string): Promise<Bar> {

    const bar = this.barsRepository.create({
      bar_name: createBarDto.bar_name,
      bar_address: createBarDto.bar_address,
      bar_latitude: createBarDto.bar_latitude,
      bar_longitude: createBarDto.bar_longitude,
      created_by: userId,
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

  // The price range is derived from the active beers served at each bar
  private async priceRanges(barId?: string) {
    const query = this.barBeersRepository
      .createQueryBuilder('bar_beer')
      .select('bar_beer.bar_id', 'bar_id')
      .addSelect('MIN(bar_beer.bar_beer_price)', 'min')
      .addSelect('MAX(bar_beer.bar_beer_price)', 'max')
      .where('bar_beer.bar_beer_is_active = true')
      .groupBy('bar_beer.bar_id');
    if (barId) query.andWhere('bar_beer.bar_id = :barId', { barId });

    const rows = await query.getRawMany<{ bar_id: string; min: string; max: string }>();
    return new Map(rows.map((row) => [row.bar_id, { min: Number(row.min), max: Number(row.max) }]));
  }

  private withPriceRange(bar: Bar, ranges: Map<string, { min: number; max: number }>): BarWithPriceRange {
    const range = ranges.get(bar.bar_id);
    return { ...bar, min_beer_price: range?.min ?? null, max_beer_price: range?.max ?? null };
  }

  async findAll(): Promise<BarWithPriceRange[]> {
    const [bars, ranges] = await Promise.all([
      this.barsRepository.find({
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
      }),
      this.priceRanges(),
    ]);
    return bars.map((bar) => this.withPriceRange(bar, ranges));
  }

  // Bars match when every active filter holds; beer-level filters (type, price) must hold for the same beer
  async search(dto: SearchBarsDto) {
    const q = dto.q?.trim();
    const query = this.barsRepository
      .createQueryBuilder('bar')
      .leftJoinAndSelect('bar.atmospheres', 'atmosphere')
      .where('bar.deleted_at IS NULL');

    if (q) {
      query.andWhere(
        `(bar.bar_name ILIKE :q OR bar.bar_address ILIKE :q OR EXISTS (
          SELECT 1 FROM bar_beer bb JOIN beer b ON b.beer_id = bb.beer_id
          WHERE bb.bar_id = bar.bar_id AND bb.bar_beer_is_active = true AND b.beer_name ILIKE :q))`,
        { q: `%${q.replace(/[\\%_]/g, '\\$&')}%` },
      );
    }

    if (dto.atmosphere_ids?.length) {
      query.andWhere(
        `(EXISTS (SELECT 1 FROM bar_atmospheres ba WHERE ba.bar_id = bar.bar_id AND ba.atmosphere_id IN (:...atmosphereIds))
          OR EXISTS (
            SELECT 1 FROM bar_review br JOIN bar_review_atmospheres bra ON bra.bar_review_id = br.bar_review_id
            WHERE br.bar_id = bar.bar_id AND bra.atmosphere_id IN (:...atmosphereIds)))`,
        { atmosphereIds: dto.atmosphere_ids },
      );
    }

    const beerConditions: string[] = [];
    const beerParams: Record<string, unknown> = {};
    if (dto.beer_type_ids?.length) {
      beerConditions.push('b.beer_type_id IN (:...beerTypeIds)');
      beerParams.beerTypeIds = dto.beer_type_ids;
    }
    if (dto.max_price !== undefined) {
      beerConditions.push('bb.bar_beer_price <= :maxPrice');
      beerParams.maxPrice = dto.max_price;
    }
    if (beerConditions.length) {
      query.andWhere(
        `EXISTS (
          SELECT 1 FROM bar_beer bb JOIN beer b ON b.beer_id = bb.beer_id
          WHERE bb.bar_id = bar.bar_id AND bb.bar_beer_is_active = true AND ${beerConditions.join(' AND ')})`,
        beerParams,
      );
    }

    const bars = await query.orderBy('bar.bar_name', 'ASC').limit(50).getMany();
    if (!bars.length) return [];

    const [ranges, menus] = await Promise.all([
      this.priceRanges(),
      this.barBeersRepository.find({
        where: { bar: { bar_id: In(bars.map((bar) => bar.bar_id)) }, bar_beer_is_active: true },
        relations: { bar: true, beer: { beer_type: true } },
        order: { bar_beer_price: 'ASC' },
      }),
    ]);

    const lowerQ = q?.toLowerCase();
    return bars.map((bar) => {
      const beers = menus
        .filter(
          (item) =>
            item.bar.bar_id === bar.bar_id &&
            (!dto.beer_type_ids?.length || dto.beer_type_ids.includes(item.beer.beer_type.beer_type_id)) &&
            (dto.max_price === undefined || item.bar_beer_price <= dto.max_price),
        )
        .map((item) => ({
          bar_beer_id: item.bar_beer_id,
          beer_name: item.beer.beer_name,
          beer_type_name: item.beer.beer_type.beer_type_name,
          price: item.bar_beer_price,
          matches_query: !!lowerQ && item.beer.beer_name.toLowerCase().includes(lowerQ),
        }))
        .sort((a, b) => Number(b.matches_query) - Number(a.matches_query) || a.price - b.price);
      return { ...this.withPriceRange(bar, ranges), beers };
    });
  }

  async findOne(id: string): Promise<BarWithPriceRange> {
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
    return this.withPriceRange(bar, await this.priceRanges(id));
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
