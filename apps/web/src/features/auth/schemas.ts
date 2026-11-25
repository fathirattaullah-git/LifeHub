import { z } from 'zod';

const email = z
  .string()
  .trim()
  .min(1, 'Email wajib diisi')
  .max(255, 'Email terlalu panjang (maksimal 255 karakter)')
  .email('Format email tidak valid');

export const loginSchema = z.object({
  email,
  password: z
    .string()
    .min(1, 'Password wajib diisi')
    .max(128, 'Password maksimal 128 karakter'),
});

export const registerSchema = z
  .object({
    email,
    displayName: z.string().trim().max(80, 'Nama maksimal 80 karakter'),
    password: z
      .string()
      .min(8, 'Password minimal 8 karakter')
      .max(128, 'Password maksimal 128 karakter'),
    confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Konfirmasi password tidak sama',
    path: ['confirmPassword'],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
