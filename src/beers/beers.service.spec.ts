import { ConflictException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BarBeer } from '../bar-beers/entities/bar-beer.entity';
import { BeerFlavor } from '../beer-flavors/entities/beer-flavor.entity';
import { BeerType } from '../beer-types/entities/beer-type.entity';
import { Brewery } from '../breweries/entities/brewery.entity';
import { Beer } from './entities/beer.entity';
import { BeersService } from './beers.service';

type BeerRepositoryMock = jest.Mocked<Pick<Repository<Beer>, 'findOneBy' | 'findOne'>> & {
  save: jest.Mock<Promise<Beer>, [entity: Beer]>;
  remove: jest.Mock<Promise<Beer>, [entity: Beer]>;
};

describe('BeersService', () => {
  const beer = {
    beer_id: 'beer-id',
    beer_name: 'Old beer',
    beer_abv: 4.5,
    beer_is_active: true,
    beer_flavor: { beer_flavor_id: 'flavor-id' },
    brewery: { brewery_id: 'brewery-id' },
    beer_type: { beer_type_id: 'type-id' },
  } as Beer;
  let service: BeersService;
  let beers: BeerRepositoryMock;
  let flavors: jest.Mocked<Pick<Repository<BeerFlavor>, 'findOneBy'>>;
  let breweries: jest.Mocked<Pick<Repository<Brewery>, 'findOneBy'>>;
  let types: jest.Mocked<Pick<Repository<BeerType>, 'findOneBy'>>;
  let offerings: jest.Mocked<Pick<Repository<BarBeer>, 'countBy'>>;

  beforeEach(() => {
    beers = {
      findOneBy: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn<Promise<Beer>, [entity: Beer]>(async (entity) => entity),
      remove: jest.fn<Promise<Beer>, [entity: Beer]>(async (entity) => entity),
    };
    flavors = { findOneBy: jest.fn() };
    breweries = { findOneBy: jest.fn() };
    types = { findOneBy: jest.fn() };
    offerings = { countBy: jest.fn() };

    service = new BeersService(
      beers as unknown as Repository<Beer>,
      flavors as unknown as Repository<BeerFlavor>,
      breweries as unknown as Repository<Brewery>,
      types as unknown as Repository<BeerType>,
      offerings as unknown as Repository<BarBeer>,
    );
  });

  it('patches beer fields and resolves changed catalog relations', async () => {
    const flavor = { beer_flavor_id: 'new-flavor' } as BeerFlavor;
    const type = { beer_type_id: 'new-type' } as BeerType;
    const brewery = { brewery_id: 'new-brewery' } as Brewery;
    beers.findOneBy.mockResolvedValue(beer);
    beers.findOne.mockResolvedValue(beer);
    flavors.findOneBy.mockResolvedValue(flavor);
    types.findOneBy.mockResolvedValue(type);
    breweries.findOneBy.mockResolvedValue(brewery);

    const result = await service.update('beer-id', {
      beer_name: 'New beer',
      beer_abv: 5.2,
      beer_is_active: false,
      beer_flavor_id: 'new-flavor',
      beer_type_id: 'new-type',
      brewery_id: 'new-brewery',
    });

    expect(beers.save).toHaveBeenCalledWith(expect.objectContaining({
      beer_name: 'New beer',
      beer_abv: 5.2,
      beer_is_active: false,
      beer_flavor: flavor,
      beer_type: type,
      brewery,
    }));
    expect(result).toBe(beer);
  });

  it('rejects deleting beers referenced by bar offerings', async () => {
    beers.findOneBy.mockResolvedValue(beer);
    offerings.countBy.mockResolvedValue(1);

    await expect(service.remove('beer-id')).rejects.toBeInstanceOf(ConflictException);
    expect(beers.remove).not.toHaveBeenCalled();
  });

  it('deletes an unused beer and reports a missing beer', async () => {
    beers.findOneBy.mockResolvedValue(beer);
    offerings.countBy.mockResolvedValue(0);

    await expect(service.remove('beer-id')).resolves.toEqual({ deleted: true, beer_id: 'beer-id' });
    expect(beers.remove).toHaveBeenCalledWith(beer);

    beers.findOneBy.mockResolvedValue(null);
    await expect(service.remove('missing-id')).rejects.toBeInstanceOf(NotFoundException);
  });
});
