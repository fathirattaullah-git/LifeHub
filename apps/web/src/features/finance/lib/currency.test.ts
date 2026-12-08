import { describe, expect, it } from 'vitest';
import {
  formatIdrDecimal,
  formatTransactionDate,
  getCategoryLabel,
} from './currency';

describe('currency', () => {
  it('memformat nominal desimal ke IDR tanpa pembulatan float', () => {
    expect(formatIdrDecimal('0.00')).toBe('Rp 0');
    expect(formatIdrDecimal('-0.00')).toBe('Rp 0');
    expect(formatIdrDecimal('50000.00')).toBe('Rp 50.000');
    expect(formatIdrDecimal('12500.50')).toBe('Rp 12.500,50');
    expect(formatIdrDecimal('-250000.00')).toBe('-Rp 250.000');
    expect(formatIdrDecimal('999999999999.99')).toBe('Rp 999.999.999.999,99');
  });

  it('memformat tanggal transaksi YYYY-MM-DD tanpa pergeseran hari', () => {
    expect(formatTransactionDate('2026-12-08')).toMatch(/8 Des 2026/);
  });

  it('menampilkan label kategori standar atau fallback teks asli', () => {
    expect(getCategoryLabel('makanan')).toBe('Makanan');
    expect(getCategoryLabel('GAJI')).toBe('Gaji');
    expect(getCategoryLabel('Donasi')).toBe('Donasi');
  });
});
