import { validateEnv } from './env.validation';

const validEnv = {
  NODE_ENV: 'test',
  PORT: '3000',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
  WEB_ORIGIN: 'http://localhost:5173',
  JWT_ACCESS_SECRET: 'a'.repeat(40),
  JWT_ACCESS_TTL: '15m',
  JWT_REFRESH_SECRET: 'b'.repeat(40),
  JWT_REFRESH_TTL: '7d',
};

describe('validateEnv', () => {
  it('menerima konfigurasi yang lengkap', () => {
    const result = validateEnv(validEnv);

    expect(result.PORT).toBe(3000);
  });

  it('menolak jika DATABASE_URL tidak ada', () => {
    expect(() => validateEnv({ ...validEnv, DATABASE_URL: undefined })).toThrow(
      'DATABASE_URL',
    );
  });

  it('menolak secret yang terlalu pendek', () => {
    expect(() =>
      validateEnv({ ...validEnv, JWT_ACCESS_SECRET: 'pendek' }),
    ).toThrow('JWT_ACCESS_SECRET');
  });

  it('menolak secret yang masih berupa nilai contoh', () => {
    expect(() =>
      validateEnv({
        ...validEnv,
        JWT_REFRESH_SECRET: 'replace_with_another_long_random_secret',
      }),
    ).toThrow('JWT_REFRESH_SECRET');
  });

  it('menolak format TTL yang salah', () => {
    expect(() =>
      validateEnv({ ...validEnv, JWT_ACCESS_TTL: '15 menit' }),
    ).toThrow('JWT_ACCESS_TTL');
  });
});
