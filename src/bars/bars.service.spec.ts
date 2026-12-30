import { ForbiddenException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Atmosphere } from '../atmospheres/entities/atmosphere.entity';
import { Characteristic } from '../characteristics/entities/characteristic.entity';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../user_role_enum';
import { AuthenticatedRequest } from '../auth/auth.guard';
import { Bar } from './entities/bar.entity';
import { BarsService } from './bars.service';

describe('BarsService.remove', () => {
  let service: BarsService;
  let bars: jest.Mocked<Pick<Repository<Bar>, 'findOneBy' | 'softDelete'>>;
  let users: jest.Mocked<Pick<Repository<User>, 'findOneBy'>>;

  beforeEach(() => {
    bars = {
      findOneBy: jest.fn(),
      softDelete: jest.fn(async (_criteria: Parameters<Repository<Bar>['softDelete']>[0]) => ({
        affected: 1,
        raw: [],
        generatedMaps: [],
      })),
    };
    users = { findOneBy: jest.fn() };
    service = new BarsService(
      bars as unknown as Repository<Bar>,
      users as unknown as Repository<User>,
      {} as Repository<Atmosphere>,
      {} as Repository<Characteristic>,
    );
  });

  it('prevents admins from deleting a user-created bar', async () => {
    bars.findOneBy.mockResolvedValue({ bar_id: 'bar-id', created_by: 'user-id' } as Bar);
    users.findOneBy.mockResolvedValue({ user_role: UserRole.USER } as User);

    await expect(service.remove('bar-id', { id: 'admin-id', role: UserRole.ADMIN } as AuthenticatedRequest['user']))
      .rejects.toBeInstanceOf(ForbiddenException);
    expect(bars.softDelete).not.toHaveBeenCalled();
  });

  it('allows admins to delete an admin-created bar', async () => {
    bars.findOneBy.mockResolvedValue({ bar_id: 'bar-id', created_by: 'creator-id' } as Bar);
    users.findOneBy.mockResolvedValue({ user_role: UserRole.ADMIN } as User);

    await expect(service.remove('bar-id', { id: 'admin-id', role: UserRole.ADMIN } as AuthenticatedRequest['user']))
      .resolves.toEqual({ deleted: true, bar_id: 'bar-id' });
    expect(bars.softDelete).toHaveBeenCalledWith('bar-id');
  });
});
