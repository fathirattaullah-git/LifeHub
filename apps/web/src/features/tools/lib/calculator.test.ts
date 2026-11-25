import { describe, expect, it } from 'vitest';
import {
  DIVIDE_BY_ZERO_MESSAGE,
  OVERFLOW_MESSAGE,
  calculatorReducer,
  compute,
  formatCalculatorDisplay,
  initialCalculatorState,
  keyToAction,
  type CalculatorAction,
  type CalculatorState,
  type Operator,
} from './calculator';

function run(...actions: CalculatorAction[]): CalculatorState {
  return actions.reduce(calculatorReducer, initialCalculatorState);
}

function typed(value: string): CalculatorAction[] {
  return [...value].map((char): CalculatorAction =>
    char === '.' ? { type: 'decimal' } : { type: 'digit', digit: char },
  );
}

const op = (operator: Operator): CalculatorAction => ({
  type: 'operator',
  operator,
});
const equals: CalculatorAction = { type: 'equals' };

describe('calculatorReducer', () => {
  it('menghitung penjumlahan sederhana', () => {
    const state = run(...typed('12'), op('add'), ...typed('7'), equals);

    expect(state.display).toBe('19');
    expect(state.expression).toBe('12 + 7 =');
  });

  it('menghitung keempat operasi dengan benar', () => {
    expect(
      run(...typed('9'), op('subtract'), ...typed('4'), equals).display,
    ).toBe('5');
    expect(
      run(...typed('6'), op('multiply'), ...typed('7'), equals).display,
    ).toBe('42');
    expect(
      run(...typed('20'), op('divide'), ...typed('8'), equals).display,
    ).toBe('2.5');
  });

  it('membuang galat floating point', () => {
    const state = run(...typed('0.1'), op('add'), ...typed('0.2'), equals);

    expect(state.display).toBe('0.3');
  });

  it('menghitung operasi berantai secara berurutan', () => {
    const state = run(
      ...typed('2'),
      op('add'),
      ...typed('3'),
      op('multiply'),
      ...typed('4'),
      equals,
    );

    expect(state.display).toBe('20');
  });

  it('mengganti operator bila ditekan dua kali berturut-turut', () => {
    const state = run(
      ...typed('5'),
      op('add'),
      op('multiply'),
      ...typed('3'),
      equals,
    );

    expect(state.display).toBe('15');
  });

  it('mengabaikan "=" bila angka kedua belum diisi', () => {
    const state = run(...typed('5'), op('add'), equals);

    expect(state.display).toBe('5');
    expect(state.operator).toBe('add');
  });

  it('melanjutkan perhitungan dari hasil sebelumnya', () => {
    const state = run(
      ...typed('2'),
      op('add'),
      ...typed('3'),
      equals,
      op('multiply'),
      ...typed('4'),
      equals,
    );

    expect(state.display).toBe('20');
  });

  it('menampilkan error saat dibagi nol dan mengabaikan operator', () => {
    const state = run(...typed('5'), op('divide'), ...typed('0'), equals);

    expect(state.error).toBe(DIVIDE_BY_ZERO_MESSAGE);
    expect(formatCalculatorDisplay(state)).toBe(DIVIDE_BY_ZERO_MESSAGE);
    expect(calculatorReducer(state, op('add'))).toBe(state);
  });

  it('memulai angka baru setelah error', () => {
    const state = run(
      ...typed('5'),
      op('divide'),
      ...typed('0'),
      equals,
      ...typed('3'),
    );

    expect(state.error).toBeNull();
    expect(state.display).toBe('3');
  });

  it('mengelola koma desimal', () => {
    expect(run({ type: 'decimal' }).display).toBe('0.');
    expect(run(...typed('1.5.')).display).toBe('1.5');
    expect(
      run(...typed('1.5'), op('add'), ...typed('1.5'), equals).display,
    ).toBe('3');
  });

  it('tidak menampilkan nol di depan', () => {
    expect(run(...typed('005')).display).toBe('5');
  });

  it('membatasi jumlah digit', () => {
    const state = run(...typed('1'.repeat(20)));

    expect(state.display).toBe('1'.repeat(15));
  });

  it('C menghapus input, AC menghapus semuanya', () => {
    const afterClearEntry = run(
      ...typed('5'),
      op('add'),
      ...typed('3'),
      { type: 'clearEntry' },
      ...typed('4'),
      equals,
    );
    expect(afterClearEntry.display).toBe('9');

    const afterClearAll = run(...typed('5'), op('add'), { type: 'clearAll' });
    expect(afterClearAll).toEqual(initialCalculatorState);
  });

  it('menghapus satu digit dengan backspace', () => {
    const backspace: CalculatorAction = { type: 'backspace' };

    expect(run(...typed('123'), backspace).display).toBe('12');
    expect(run(...typed('1'), backspace).display).toBe('0');
  });

  it('menampilkan hasil negatif dan memakai koma pada tampilan', () => {
    const negative = run(...typed('3'), op('subtract'), ...typed('5'), equals);
    expect(negative.display).toBe('-2');

    expect(formatCalculatorDisplay(run(...typed('1.5')))).toBe('1,5');
  });
});

describe('compute', () => {
  it('menolak hasil yang melampaui batas angka', () => {
    expect(compute(1e308, 'multiply', 10)).toEqual({
      ok: false,
      error: OVERFLOW_MESSAGE,
    });
  });
});

describe('keyToAction', () => {
  it('memetakan tombol keyboard ke aksi', () => {
    expect(keyToAction('7')).toEqual({ type: 'digit', digit: '7' });
    expect(keyToAction('.')).toEqual({ type: 'decimal' });
    expect(keyToAction(',')).toEqual({ type: 'decimal' });
    expect(keyToAction('+')).toEqual({ type: 'operator', operator: 'add' });
    expect(keyToAction('-')).toEqual({
      type: 'operator',
      operator: 'subtract',
    });
    expect(keyToAction('*')).toEqual({
      type: 'operator',
      operator: 'multiply',
    });
    expect(keyToAction('x')).toEqual({
      type: 'operator',
      operator: 'multiply',
    });
    expect(keyToAction('/')).toEqual({ type: 'operator', operator: 'divide' });
    expect(keyToAction('Enter')).toEqual({ type: 'equals' });
    expect(keyToAction('Backspace')).toEqual({ type: 'backspace' });
    expect(keyToAction('Delete')).toEqual({ type: 'clearEntry' });
    expect(keyToAction('Escape')).toEqual({ type: 'clearAll' });
  });

  it('mengabaikan tombol yang tidak dikenal', () => {
    expect(keyToAction('a')).toBeNull();
    expect(keyToAction('10')).toBeNull();
    expect(keyToAction('Shift')).toBeNull();
  });
});
