import { ValidateBy } from 'class-validator';

/** PostgreSQL tidak bisa menyimpan karakter NUL (\u0000) di kolom teks. */
export const NoNullChar = (): PropertyDecorator =>
  ValidateBy({
    name: 'noNullChar',
    validator: {
      validate: (value: unknown): boolean =>
        typeof value !== 'string' || !value.includes('\u0000'),
      defaultMessage: () => '$property tidak boleh memuat karakter NUL',
    },
  });
