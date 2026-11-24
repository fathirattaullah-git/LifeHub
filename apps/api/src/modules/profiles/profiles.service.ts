import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { toPublicUser, type PublicUser } from '../users/user.mapper';
import { UsersService } from '../users/users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfilesService {
  constructor(
    private readonly usersService: UsersService,
    private readonly prisma: PrismaService,
  ) {}

  async getMe(userId: string): Promise<PublicUser> {
    const user = await this.usersService.findById(userId);
    if (!user || !user.isActive) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Pengguna tidak ditemukan',
      });
    }
    return toPublicUser(user);
  }

  async updateMe(userId: string, dto: UpdateProfileDto): Promise<PublicUser> {
    const displayName =
      dto.displayName === undefined ? undefined : dto.displayName || null;

    await this.prisma.profile.upsert({
      where: { userId },
      update: { displayName },
      create: { userId, displayName: displayName ?? null },
    });
    return this.getMe(userId);
  }
}
