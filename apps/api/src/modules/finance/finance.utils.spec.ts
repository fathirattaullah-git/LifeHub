import {
  formatUtcDateOnly,
  isValidDateOnlyString,
  isValidPositiveMoney,
  normalizeMoneyInput,
  parseDateOnlyToUtc,
} from './finance.utils';

describe('finance.utils', () => {
  it('memvalidasi tanggal kalender YYYY-MM-DD dengan ketat', () => {
    expect(isValidDateOnlyString('2026-12-08')).toBe(true);
    expect(isValidDateOnlyString('2024-02-29')).toBe(true);
    expect(isValidDateOnlyString('2026-02-29')).toBe(false);
    expect(isValidDateOnlyString('2026-13-01')).toBe(false);
    expect(isValidDateOnlyString('2026-12-08T00:00:00Z')).toBe(false);
  });

  it('memvalidasi nominal uang positif hingga 2 desimal', () => {
    expect(isValidPositiveMoney(normalizeMoneyInput('150000'))).toBe(true);
    expect(isValidPositiveMoney(normalizeMoneyInput('12500.50'))).toBe(true);
    expect(isValidPositiveMoney(normalizeMoneyInput(0.01))).toBe(true);
    expect(isValidPositiveMoney(normalizeMoneyInput('0'))).toBe(false);
    expect(isValidPositiveMoney(normalizeMoneyInput('0.00'))).toBe(false);
    expect(isValidPositiveMoney(normalizeMoneyInput('-100'))).toBe(false);
    expect(isValidPositiveMoney(normalizeMoneyInput('10.123'))).toBe(false);
    expect(isValidPositiveMoney(normalizeMoneyInput('1000000000000'))).toBe(
      false,
    );
  });

  it('mengonversi tanggal tanpa pergeseran zona waktu', () => {
    const date = parseDateOnlyToUtc('2026-12-08');
    expect(formatUtcDateOnly(date)).toBe('2026-12-08');
  });
});
