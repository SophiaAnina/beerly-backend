import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/user-role.enum';

// Creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD. Skipped when they are not set.
@Injectable()
export class AdminSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeeder.name);

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
  ) { }

  async onApplicationBootstrap() {
    const email = this.config.get<string>('ADMIN_EMAIL')?.trim().toLowerCase();
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!email || !password) return;

    const existing = await this.usersRepository.findOneBy({ email });
    if (existing) {
      if (existing.user_role !== UserRole.ADMIN) {
        await this.usersRepository.update({ user_id: existing.user_id }, { user_role: UserRole.ADMIN });
        this.logger.log(`Promoted ${email} to admin`);
      }
      return;
    }

    await this.usersRepository.save(
      this.usersRepository.create({
        name: this.config.get<string>('ADMIN_NAME', 'Admin'),
        last_name: 'Admin',
        date_of_birth: '1970-01-01',
        email,
        hashed_password: await bcrypt.hash(password, 12),
        user_role: UserRole.ADMIN,
        user_verified_at: new Date(),
        deleted_at: null,
        verification_key: null,
        reset_password_key: null,
      }),
    );
    this.logger.log(`Created admin account ${email}`);
  }
}
