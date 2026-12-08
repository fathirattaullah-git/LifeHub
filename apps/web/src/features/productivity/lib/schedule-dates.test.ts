import { describe, expect, it } from 'vitest';
import {
  formatEventTimeRange,
  fromDateTimeLocalInZone,
  getDateKey,
  getDayRangeUtc,
  resolveTimeZone,
  toDateTimeLocalInZone,
} from './schedule-dates';

describe('schedule-dates', () => {
  it('memvalidasi timezone dan fallback ke Asia/Jakarta', () => {
    expect(resolveTimeZone('Asia/Tokyo')).toBe('Asia/Tokyo');
    expect(resolveTimeZone('Invalid/Zone')).toBe('Asia/Jakarta');
    expect(resolveTimeZone(null)).toBe('Asia/Jakarta');
  });

  it('mengonversi datetime-local <-> UTC sesuai zona waktu pengguna', () => {
    const utc = fromDateTimeLocalInZone('2026-12-10T09:30', 'Asia/Jakarta');
    expect(utc).toBe('2026-12-10T02:30:00.000Z');
    expect(toDateTimeLocalInZone(utc, 'Asia/Jakarta')).toBe('2026-12-10T09:30');
    expect(toDateTimeLocalInZone(utc, 'Asia/Tokyo')).toBe('2026-12-10T11:30');
  });

  it('menghitung rentang awal-akhir hari dalam UTC menurut zona waktu', () => {
    expect(getDayRangeUtc('2026-12-10', 'Asia/Jakarta')).toEqual({
      from: '2026-12-09T17:00:00.000Z',
      to: '2026-12-10T16:59:59.999Z',
    });
    expect(getDateKey('2026-12-09T18:00:00.000Z', 'Asia/Jakarta')).toBe(
      '2026-12-10',
    );
    expect(getDateKey('2026-12-09T18:00:00.000Z', 'UTC')).toBe('2026-12-09');
  });

  it('memformat rentang waktu agenda pada hari yang sama', () => {
    const text = formatEventTimeRange(
      '2026-12-10T02:00:00.000Z',
      '2026-12-10T03:30:00.000Z',
      'Asia/Jakarta',
    );
    expect(text).toMatch(/09[.:]00\s–\s10[.:]30/);
  });
});
