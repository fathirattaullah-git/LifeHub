import { describe, expect, it } from 'vitest';
import {
  convertInput,
  convertValue,
  formatNumber,
  parseNumberInput,
  type CategoryId,
} from './converter';

interface Case {
  category: CategoryId;
  from: string;
  to: string;
  value: number;
  expected: number;
}

// Nilai referensi yang dikenal luas.
const cases: Case[] = [
  { category: 'length', from: 'km', to: 'm', value: 1, expected: 1000 },
  { category: 'length', from: 'm', to: 'cm', value: 1, expected: 100 },
  { category: 'length', from: 'mm', to: 'm', value: 250, expected: 0.25 },
  { category: 'length', from: 'cm', to: 'km', value: 150000, expected: 1.5 },
  { category: 'length', from: 'm', to: 'mm', value: 0.5, expected: 500 },
  { category: 'mass', from: 'kg', to: 'g', value: 1, expected: 1000 },
  { category: 'mass', from: 'mg', to: 'g', value: 1500, expected: 1.5 },
  { category: 'mass', from: 'g', to: 'kg', value: 2500, expected: 2.5 },
  { category: 'mass', from: 'kg', to: 'mg', value: 0.001, expected: 1000 },
  { category: 'volume', from: 'l', to: 'ml', value: 2.5, expected: 2500 },
  { category: 'volume', from: 'ml', to: 'l', value: 250, expected: 0.25 },
  { category: 'temperature', from: 'c', to: 'f', value: 100, expected: 212 },
  { category: 'temperature', from: 'c', to: 'f', value: 0, expected: 32 },
  { category: 'temperature', from: 'f', to: 'c', value: 32, expected: 0 },
  { category: 'temperature', from: 'c', to: 'k', value: 0, expected: 273.15 },
  { category: 'temperature', from: 'k', to: 'c', value: 0, expected: -273.15 },
  { category: 'temperature', from: 'c', to: 'f', value: -40, expected: -40 },
  { category: 'temperature', from: 'f', to: 'k', value: 212, expected: 373.15 },
  { category: 'temperature', from: 'k', to: 'f', value: 273.15, expected: 32 },
];

describe('convertValue', () => {
  it.each(cases)(
    '$category: $value $from → $to = $expected',
    ({ category, from, to, value, expected }) => {
      expect(convertValue(category, value, from, to)).toEqual({
        ok: true,
        value: expected,
      });
    },
  );

  it('mengembalikan nilai yang sama untuk satuan yang sama', () => {
    expect(convertValue('length', 12.5, 'cm', 'cm')).toEqual({
      ok: true,
      value: 12.5,
    });
  });

  it('menolak suhu di bawah nol mutlak, tetapi menerima nol mutlak', () => {
    expect(convertValue('temperature', -300, 'c', 'f').ok).toBe(false);
    expect(convertValue('temperature', -1, 'k', 'c').ok).toBe(false);
    expect(convertValue('temperature', -459.67, 'f', 'k')).toEqual({
      ok: true,
      value: 0,
    });
  });

  it('menolak satuan yang tidak dikenal', () => {
    expect(convertValue('length', 1, 'm', 'inci').ok).toBe(false);
    expect(convertValue('temperature', 1, 'c', 'x').ok).toBe(false);
  });
});

describe('parseNumberInput', () => {
  it('menerima koma maupun titik sebagai desimal', () => {
    expect(parseNumberInput('12,5')).toEqual({ status: 'ok', value: 12.5 });
    expect(parseNumberInput('12.5')).toEqual({ status: 'ok', value: 12.5 });
    expect(parseNumberInput(' -3 ')).toEqual({ status: 'ok', value: -3 });
    expect(parseNumberInput(',5')).toEqual({ status: 'ok', value: 0.5 });
    expect(parseNumberInput('5,')).toEqual({ status: 'ok', value: 5 });
  });

  it('mengenali input kosong', () => {
    expect(parseNumberInput('')).toEqual({ status: 'empty' });
    expect(parseNumberInput('   ')).toEqual({ status: 'empty' });
  });

  it('menolak input yang bukan angka tunggal', () => {
    for (const input of [
      'abc',
      '1.000.000',
      '1,2,3',
      '1e3',
      '--5',
      '-',
      '12a',
    ]) {
      expect(parseNumberInput(input)).toEqual({ status: 'invalid' });
    }
  });
});

describe('formatNumber', () => {
  it('memakai koma desimal tanpa pemisah ribuan', () => {
    expect(formatNumber(0.25)).toBe('0,25');
    expect(formatNumber(100000)).toBe('100000');
    expect(formatNumber(373.15)).toBe('373,15');
  });

  it('tidak menampilkan nol negatif', () => {
    expect(formatNumber(-0)).toBe('0');
  });
});

describe('convertInput', () => {
  it('mengembalikan hasil terformat', () => {
    expect(convertInput('length', '1', 'km', 'm')).toEqual({
      status: 'ok',
      value: 1000,
      inputText: '1',
      text: '1000',
    });
  });

  it('melaporkan input kosong dan tidak valid', () => {
    expect(convertInput('length', '', 'm', 'cm')).toEqual({ status: 'empty' });
    expect(convertInput('length', 'abc', 'm', 'cm').status).toBe('invalid');
  });

  it('melaporkan pesan dari konversi yang ditolak', () => {
    const outcome = convertInput('temperature', '-300', 'c', 'f');

    expect(outcome.status).toBe('invalid');
    if (outcome.status === 'invalid') {
      expect(outcome.message).toMatch(/nol mutlak/i);
    }
  });
});
