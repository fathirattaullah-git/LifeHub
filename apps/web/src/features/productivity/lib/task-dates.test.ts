import { describe, expect, it } from 'vitest';
import {
  fromDateTimeLocalValue,
  getDueState,
  toDateTimeLocalValue,
} from './task-dates';

// Tanggal dibuat dengan konstruktor lokal agar hasilnya tidak bergantung zona waktu.
const at = (y: number, m: number, d: number, h = 0, min = 0) =>
  new Date(y, m - 1, d, h, min).toISOString();

describe('getDueState', () => {
  const now = new Date(2026, 11, 1, 12, 0);

  it('mengenali tenggat yang sudah lewat', () => {
    expect(getDueState(at(2026, 12, 1, 8), now)).toBe('overdue');
    expect(getDueState(at(2026, 11, 30, 23), now)).toBe('overdue');
  });

  it('mengenali tenggat hari ini yang belum lewat', () => {
    expect(getDueState(at(2026, 12, 1, 18), now)).toBe('today');
  });

  it('mengenali tenggat yang akan datang', () => {
    expect(getDueState(at(2026, 12, 2, 9), now)).toBe('upcoming');
  });
});

describe('konversi datetime-local', () => {
  it('bolak-balik tanpa mengubah nilai', () => {
    const local = '2026-12-01T09:30';

    const iso = fromDateTimeLocalValue(local);

    expect(iso).not.toBeNull();
    expect(toDateTimeLocalValue(iso)).toBe(local);
  });

  it('mengembalikan null atau string kosong untuk nilai kosong atau tidak valid', () => {
    expect(fromDateTimeLocalValue('')).toBeNull();
    expect(fromDateTimeLocalValue('bukan tanggal')).toBeNull();
    expect(toDateTimeLocalValue(null)).toBe('');
    expect(toDateTimeLocalValue('bukan tanggal')).toBe('');
  });
});
