import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma, type Profile, type User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export type UserWithProfile = User & { profile: Profile | null };

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string): Promise<UserWithProfile | null> {
    return this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });
  }

  findById(id: string): Promise<UserWithProfile | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: { profile: true },
    });
  }

  async createWithProfile(input: {
    email: string;
    passwordHash: string;
    displayName?: string;
  }): Promise<UserWithProfile> {
    try {
      return await this.prisma.user.create({
        data: {
          email: input.email,
          passwordHash: input.passwordHash,
          profile: { create: { displayName: input.displayName || null } },
        },
        include: { profile: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'EMAIL_ALREADY_REGISTERED',
          message: 'Email sudah terdaftar',
        });
      }
      throw error;
    }
  }
}
