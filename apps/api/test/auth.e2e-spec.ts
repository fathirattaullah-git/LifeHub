/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access */
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';

const CSRF = { 'X-Requested-With': 'lifehub-web' };
const PASSWORD = 'PasswordKuat123';

function refreshCookieOf(res: { headers: Record<string, unknown> }): string {
  const raw = res.headers['set-cookie'];
  const cookies = Array.isArray(raw) ? (raw as string[]) : [];
  const cookie = cookies.find((item) => item.startsWith('lifehub_rt='));
  if (!cookie) {
    throw new Error('Cookie refresh tidak ditemukan');
  }
  return cookie.split(';')[0];
}

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  const api = () => request(app.getHttpServer());

  const register = (email: string) =>
    api()
      .post('/api/v1/auth/register')
      .set(CSRF)
      .send({ email, password: PASSWORD, displayName: 'Tes' });

  const refresh = (cookie: string) =>
    api().post('/api/v1/auth/refresh').set(CSRF).set('Cookie', cookie);

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('mendaftarkan pengguna, menyimpan hash, dan menetapkan cookie aman', async () => {
    const res = await register('a@contoh.com').expect(201);

    expect(res.body.data.accessToken).toEqual(expect.any(String));
    expect(res.body.data.user.email).toBe('a@contoh.com');
    expect(res.body.data.user).not.toHaveProperty('passwordHash');

    const setCookie = (res.headers['set-cookie'] as unknown as string[]).join(
      ';',
    );
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Path=/api/v1/auth');

    const stored = await prisma.user.findUniqueOrThrow({
      where: { email: 'a@contoh.com' },
    });
    expect(stored.passwordHash.startsWith('$argon2id$')).toBe(true);

    const tokenValue = refreshCookieOf(res).split('=')[1];
    const tokens = await prisma.refreshToken.findMany();
    expect(tokens).toHaveLength(1);
    expect(tokens[0].tokenHash).not.toBe(tokenValue);
  });

  it('menolak email yang sudah terdaftar', async () => {
    await register('a@contoh.com').expect(201);
    const res = await register('A@Contoh.com').expect(409);

    expect(res.body.code).toBe('EMAIL_ALREADY_REGISTERED');
  });

  it('menolak input tidak valid dengan format error seragam', async () => {
    const res = await api()
      .post('/api/v1/auth/register')
      .set(CSRF)
      .send({ email: 'bukan-email', password: 'pendek', hacker: true })
      .expect(400);

    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  it('menolak login dengan password salah atau email tidak terdaftar', async () => {
    await register('a@contoh.com').expect(201);

    const wrongPassword = await api()
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'a@contoh.com', password: 'SalahSemua123' })
      .expect(401);
    const unknownEmail = await api()
      .post('/api/v1/auth/login')
      .set(CSRF)
      .send({ email: 'tidak-ada@contoh.com', password: PASSWORD })
      .expect(401);

    expect(wrongPassword.body.code).toBe('INVALID_CREDENTIALS');
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it('menolak permintaan auth tanpa header CSRF', async () => {
    const res = await api()
      .post('/api/v1/auth/login')
      .send({ email: 'a@contoh.com', password: PASSWORD })
      .expect(403);

    expect(res.body.code).toBe('CSRF_REJECTED');
  });

  it('melindungi profil: butuh token valid dan hanya mengembalikan data sendiri', async () => {
    await api().get('/api/v1/profiles/me').expect(401);
    await api()
      .get('/api/v1/profiles/me')
      .set('Authorization', 'Bearer token-palsu')
      .expect(401);

    const a = await register('a@contoh.com').expect(201);
    const b = await register('b@contoh.com').expect(201);

    const profileA = await api()
      .get('/api/v1/profiles/me')
      .set('Authorization', `Bearer ${a.body.data.accessToken}`)
      .expect(200);
    const profileB = await api()
      .get('/api/v1/profiles/me')
      .set('Authorization', `Bearer ${b.body.data.accessToken}`)
      .expect(200);

    expect(profileA.body.data.email).toBe('a@contoh.com');
    expect(profileB.body.data.email).toBe('b@contoh.com');
    expect(profileA.body.data).not.toHaveProperty('passwordHash');
  });

  it('mengubah nama tampilan', async () => {
    const a = await register('a@contoh.com').expect(201);

    const res = await api()
      .patch('/api/v1/profiles/me')
      .set('Authorization', `Bearer ${a.body.data.accessToken}`)
      .send({ displayName: '  Nama Baru  ' })
      .expect(200);

    expect(res.body.data.displayName).toBe('Nama Baru');
  });

  it('merotasi refresh token, dan token lama tidak bisa dipakai ulang', async () => {
    const first = await register('a@contoh.com').expect(201);
    const cookie1 = refreshCookieOf(first);

    const rotated = await refresh(cookie1).expect(200);
    const cookie2 = refreshCookieOf(rotated);
    expect(cookie2).not.toBe(cookie1);
    expect(rotated.body.data.accessToken).toEqual(expect.any(String));

    // Dipakai ulang dalam masa tenggang: ditolak, sesi baru tetap hidup.
    await refresh(cookie1).expect(401);
    await refresh(cookie2).expect(200);
  });

  it('mencabut semua sesi bila token lama dipakai ulang setelah masa tenggang', async () => {
    const first = await register('a@contoh.com').expect(201);
    const cookie1 = refreshCookieOf(first);
    const rotated = await refresh(cookie1).expect(200);
    const cookie2 = refreshCookieOf(rotated);

    await prisma.refreshToken.updateMany({
      where: { revokedAt: { not: null } },
      data: { revokedAt: new Date(Date.now() - 60_000) },
    });

    await refresh(cookie1).expect(401);
    await refresh(cookie2).expect(401);
  });

  it('logout mencabut sesi', async () => {
    const first = await register('a@contoh.com').expect(201);
    const cookie = refreshCookieOf(first);

    await api()
      .post('/api/v1/auth/logout')
      .set(CSRF)
      .set('Cookie', cookie)
      .expect(204);

    await refresh(cookie).expect(401);
  });
});
