import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './schemas';

const validRegister = {
  email: 'a@contoh.com',
  displayName: '',
  password: 'PasswordKuat123',
  confirmPassword: 'PasswordKuat123',
};

describe('loginSchema', () => {
  it('menerima data valid dan memangkas spasi pada email', () => {
    const result = loginSchema.safeParse({
      email: '  a@contoh.com ',
      password: 'x',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('a@contoh.com');
    }
  });

  it('menolak email tidak valid dan password kosong', () => {
    const result = loginSchema.safeParse({
      email: 'bukan-email',
      password: '',
    });

    expect(result.success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('menerima data valid', () => {
    expect(registerSchema.safeParse(validRegister).success).toBe(true);
  });

  it('menolak password yang terlalu pendek', () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password: 'pendek',
      confirmPassword: 'pendek',
    });

    expect(result.success).toBe(false);
  });

  it('menolak konfirmasi password yang berbeda', () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      confirmPassword: 'Berbeda12345',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['confirmPassword']);
    }
  });
});
