import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Prisma } from '@prisma/client';
import { createHmac, randomBytes } from 'node:crypto';
import { parseDurationMs } from '../../common/utils/duration';
import { PrismaService } from '../../prisma/prisma.service';

// Pemakaian ulang token dalam rentang ini dianggap race antar-tab,
// bukan pencurian.
const REUSE_GRACE_MS = 10_000;

export interface IssuedRefreshToken {
  token: string;
  expiresAt: Date;
}

export interface RotatedRefreshToken extends IssuedRefreshToken {
  userId: string;
}

@Injectable()
export class TokensService {
  private readonly refreshSecret: string;
  private readonly refreshTtlMs: number;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    config: ConfigService,
  ) {
    this.refreshSecret = config.getOrThrow<string>('JWT_REFRESH_SECRET');
    this.refreshTtlMs = parseDurationMs(
      config.getOrThrow<string>('JWT_REFRESH_TTL'),
    );
  }

  signAccessToken(userId: string): Promise<string> {
    return this.jwtService.signAsync({ sub: userId });
  }

  issueRefreshToken(userId: string): Promise<IssuedRefreshToken> {
    return this.createRefreshToken(this.prisma, userId);
  }

  /**
   * Mencabut token lama dan membuat yang baru. Mengembalikan null bila
   * token tidak bisa dipakai (tidak ada, kedaluwarsa, atau sudah dicabut).
   */
  async rotateRefreshToken(token: string): Promise<RotatedRefreshToken | null> {
    const tokenHash = this.hash(token);
    const now = new Date();

    const outcome = await this.prisma.$transaction(async (tx) => {
      const record = await tx.refreshToken.findUnique({ where: { tokenHash } });
      if (!record) {
        return { status: 'invalid' as const };
      }

      // Hanya satu request yang bisa "menang" mencabut token yang sama.
      const { count } = await tx.refreshToken.updateMany({
        where: { id: record.id, revokedAt: null, expiresAt: { gt: now } },
        data: { revokedAt: now },
      });
      if (count === 0) {
        return { status: 'unusable' as const, record };
      }

      const next = await this.createRefreshToken(tx, record.userId);
      return {
        status: 'rotated' as const,
        userId: record.userId,
        token: next.token,
        expiresAt: next.expiresAt,
      };
    });

    if (outcome.status === 'rotated') {
      return {
        userId: outcome.userId,
        token: outcome.token,
        expiresAt: outcome.expiresAt,
      };
    }

    if (
      outcome.status === 'unusable' &&
      outcome.record.revokedAt &&
      now.getTime() - outcome.record.revokedAt.getTime() > REUSE_GRACE_MS
    ) {
      // Token yang sudah dicabut dipakai lagi: curigai pencurian.
      await this.revokeAllForUser(outcome.record.userId);
    }

    return null;
  }

  async revokeRefreshToken(token: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: this.hash(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async createRefreshToken(
    client: Prisma.TransactionClient,
    userId: string,
  ): Promise<IssuedRefreshToken> {
    const token = randomBytes(48).toString('base64url');
    const expiresAt = new Date(Date.now() + this.refreshTtlMs);
    await client.refreshToken.create({
      data: { userId, tokenHash: this.hash(token), expiresAt },
    });
    return { token, expiresAt };
  }

  private hash(token: string): string {
    return createHmac('sha256', this.refreshSecret).update(token).digest('hex');
  }
}
