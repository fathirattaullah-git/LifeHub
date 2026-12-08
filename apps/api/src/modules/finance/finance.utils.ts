import { ValidateBy } from 'class-validator';

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const DECIMAL_MONEY_REGEX = /^\d{1,12}(\.\d{1,2})?$/;

export function isValidDateOnlyString(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = DATE_ONLY_REGEX.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const IsDateOnly = (): PropertyDecorator =>
  ValidateBy({
    name: 'isDateOnly',
    validator: {
      validate: (value: unknown): boolean => isValidDateOnlyString(value),
      defaultMessage: () =>
        '$property harus berformat tanggal YYYY-MM-DD yang valid',
    },
  });

export function normalizeMoneyInput(value: unknown): unknown {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value.toString() : '';
  }
  if (typeof value === 'string') {
    return value.trim();
  }
  return value;
}

export function isValidPositiveMoney(value: unknown): boolean {
  if (typeof value !== 'string' || !DECIMAL_MONEY_REGEX.test(value)) {
    return false;
  }
  const [whole, fraction = ''] = value.split('.');
  const cents = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  return cents > 0n;
}

export const IsPositiveMoney = (): PropertyDecorator =>
  ValidateBy({
    name: 'isPositiveMoney',
    validator: {
      validate: (value: unknown): boolean => isValidPositiveMoney(value),
      defaultMessage: () =>
        '$property harus berupa angka positif dengan maksimal 2 angka desimal',
    },
  });

export function parseDateOnlyToUtc(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function formatUtcDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}
