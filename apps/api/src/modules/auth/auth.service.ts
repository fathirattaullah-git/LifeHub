import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { toPublicUser, type PublicUser } from '../users/user.mapper';
import { UsersService, type UserWithProfile } from '../users/users.service';
import { TokensService, type IssuedRefreshToken } from './tokens.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface AuthResult {
  accessToken: string;
  refreshToken: IssuedRefreshToken;
  user: PublicUser;
}

const invalidCredentials = () =>
  new UnauthorizedException({
    code: 'INVALID_CREDENTIALS',
    message: 'Email atau password salah',
  });

const invalidSession = () =>
  new UnauthorizedException({
    code: 'INVALID_REFRESH_TOKEN',
    message: 'Sesi tidak valid, silakan masuk kembali',
  });

@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>;

  constructor(
    private readonly usersService: UsersService,
    private readonly tokensService: TokensService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const passwordHash = await this.hashPassword(dto.password);
    const user = await this.usersService.createWithProfile({
      email: dto.email,
      passwordHash,
      displayName: dto.displayName,
    });
    return this.startSession(user);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.usersService.findByEmail(dto.email);
    // Email tidak terdaftar tetap memverifikasi hash palsu agar waktu
    // responsnya tidak membocorkan keberadaan akun.
    const hash = user?.passwordHash ?? (await this.getDummyHash());
    const isValid = await argon2.verify(hash, dto.password).catch(() => false);

    if (!user || !isValid || !user.isActive) {
      throw invalidCredentials();
    }
    return this.startSession(user);
  }

  async refresh(token: string): Promise<AuthResult> {
    const rotated = await this.tokensService.rotateRefreshToken(token);
    if (!rotated) {
      throw invalidSession();
    }

    const user = await this.usersService.findById(rotated.userId);
    if (!user || !user.isActive) {
      await this.tokensService.revokeAllForUser(rotated.userId);
      throw invalidSession();
    }

    return {
      accessToken: await this.tokensService.signAccessToken(user.id),
      refreshToken: { token: rotated.token, expiresAt: rotated.expiresAt },
      user: toPublicUser(user),
    };
  }

  async logout(token: string | undefined): Promise<void> {
    if (token) {
      await this.tokensService.revokeRefreshToken(token);
    }
  }

  private async startSession(user: UserWithProfile): Promise<AuthResult> {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokensService.signAccessToken(user.id),
      this.tokensService.issueRefreshToken(user.id),
    ]);
    return { accessToken, refreshToken, user: toPublicUser(user) };
  }

  private hashPassword(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= this.hashPassword('password-palsu-untuk-penyamaran');
    return this.dummyHash;
  }
}
