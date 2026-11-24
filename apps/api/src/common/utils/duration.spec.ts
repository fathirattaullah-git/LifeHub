import { parseDurationMs, parseDurationSeconds } from './duration';

describe('duration', () => {
  it('mengubah tiap satuan dengan benar', () => {
    expect(parseDurationMs('30s')).toBe(30_000);
    expect(parseDurationMs('15m')).toBe(900_000);
    expect(parseDurationMs('2h')).toBe(7_200_000);
    expect(parseDurationMs('7d')).toBe(604_800_000);
  });

  it('mengubah ke detik', () => {
    expect(parseDurationSeconds('15m')).toBe(900);
  });

  it('menolak format yang tidak valid', () => {
    expect(() => parseDurationMs('abc')).toThrow();
    expect(() => parseDurationMs('10')).toThrow();
  });
});
