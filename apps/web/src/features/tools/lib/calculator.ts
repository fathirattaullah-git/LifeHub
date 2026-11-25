export type Operator = 'add' | 'subtract' | 'multiply' | 'divide';

export const OPERATOR_SYMBOLS: Record<Operator, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
};

export const OPERATOR_LABELS: Record<Operator, string> = {
  add: 'Tambah',
  subtract: 'Kurang',
  multiply: 'Kali',
  divide: 'Bagi',
};

export interface CalculatorState {
  /** Angka yang sedang diketik atau hasil terakhir (memakai titik desimal). */
  display: string;
  accumulator: number | null;
  operator: Operator | null;
  waitingForOperand: boolean;
  error: string | null;
  expression: string;
}

export type CalculatorAction =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; operator: Operator }
  | { type: 'equals' }
  | { type: 'clearEntry' }
  | { type: 'clearAll' }
  | { type: 'backspace' };

export const DIVIDE_BY_ZERO_MESSAGE = 'Tidak dapat dibagi nol';
export const OVERFLOW_MESSAGE = 'Hasil terlalu besar';

const MAX_DIGITS = 15;

export const initialCalculatorState: CalculatorState = {
  display: '0',
  accumulator: null,
  operator: null,
  waitingForOperand: false,
  error: null,
  expression: '',
};

type ComputeResult = { ok: true; value: number } | { ok: false; error: string };

function apply(left: number, operator: Operator, right: number): number {
  switch (operator) {
    case 'add':
      return left + right;
    case 'subtract':
      return left - right;
    case 'multiply':
      return left * right;
    case 'divide':
      return left / right;
  }
}

export function compute(
  left: number,
  operator: Operator,
  right: number,
): ComputeResult {
  if (operator === 'divide' && right === 0) {
    return { ok: false, error: DIVIDE_BY_ZERO_MESSAGE };
  }

  const raw = apply(left, operator, right);
  if (!Number.isFinite(raw)) {
    return { ok: false, error: OVERFLOW_MESSAGE };
  }

  // 15 digit signifikan membuang galat floating point (0,1 + 0,2).
  return { ok: true, value: Number(raw.toPrecision(15)) };
}

function toDisplay(value: string): string {
  return value.replace('.', ',');
}

export function formatCalculatorDisplay(state: CalculatorState): string {
  return state.error ?? toDisplay(state.display);
}

function countDigits(value: string): number {
  return value.replace(/[^0-9]/g, '').length;
}

function failure(error: string): CalculatorState {
  return { ...initialCalculatorState, error };
}

function clearedExpression(state: CalculatorState): string {
  // Mengetik angka baru setelah "=" memulai perhitungan baru.
  return state.operator === null ? '' : state.expression;
}

function inputDigit(state: CalculatorState, digit: string): CalculatorState {
  if (state.waitingForOperand) {
    return {
      ...state,
      display: digit,
      waitingForOperand: false,
      expression: clearedExpression(state),
    };
  }
  if (state.display === '0') {
    return { ...state, display: digit };
  }
  if (countDigits(state.display) >= MAX_DIGITS) {
    return state;
  }
  return { ...state, display: state.display + digit };
}

function inputDecimal(state: CalculatorState): CalculatorState {
  if (state.waitingForOperand) {
    return {
      ...state,
      display: '0.',
      waitingForOperand: false,
      expression: clearedExpression(state),
    };
  }
  if (state.display.includes('.')) {
    return state;
  }
  return { ...state, display: `${state.display}.` };
}

function startOperation(
  state: CalculatorState,
  value: number,
  operator: Operator,
): CalculatorState {
  return {
    ...state,
    display: String(value),
    accumulator: value,
    operator,
    waitingForOperand: true,
    expression: `${toDisplay(String(value))} ${OPERATOR_SYMBOLS[operator]}`,
  };
}

function inputOperator(
  state: CalculatorState,
  operator: Operator,
): CalculatorState {
  const { accumulator: previous, operator: pending } = state;

  // Operasi berantai dihitung berurutan: 2 + 3 × 4 menjadi (2 + 3) × 4.
  if (pending !== null && previous !== null && !state.waitingForOperand) {
    const result = compute(previous, pending, Number(state.display));
    if (!result.ok) {
      return failure(result.error);
    }
    return startOperation(state, result.value, operator);
  }

  // Operator ditekan lagi sebelum angka kedua: cukup ganti operatornya.
  const base =
    previous !== null && state.waitingForOperand
      ? previous
      : Number(state.display);
  return startOperation(state, base, operator);
}

function evaluate(state: CalculatorState): CalculatorState {
  // Tanpa operator atau angka kedua ("5 + ="), tidak ada yang dihitung.
  if (
    state.operator === null ||
    state.accumulator === null ||
    state.waitingForOperand
  ) {
    return state;
  }

  const right = Number(state.display);
  const result = compute(state.accumulator, state.operator, right);
  if (!result.ok) {
    return failure(result.error);
  }

  return {
    display: String(result.value),
    accumulator: null,
    operator: null,
    waitingForOperand: true,
    error: null,
    expression: `${toDisplay(String(state.accumulator))} ${OPERATOR_SYMBOLS[state.operator]} ${toDisplay(String(right))} =`,
  };
}

function backspace(state: CalculatorState): CalculatorState {
  if (state.waitingForOperand) {
    return state;
  }
  const next = state.display.slice(0, -1);
  return { ...state, display: next === '' || next === '-' ? '0' : next };
}

export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  if (action.type === 'clearAll') {
    return initialCalculatorState;
  }

  if (state.error) {
    // Setelah error, hanya hapus atau mulai angka baru yang diterima.
    if (action.type === 'clearEntry') {
      return initialCalculatorState;
    }
    if (action.type === 'digit' || action.type === 'decimal') {
      return calculatorReducer(initialCalculatorState, action);
    }
    return state;
  }

  switch (action.type) {
    case 'digit':
      return inputDigit(state, action.digit);
    case 'decimal':
      return inputDecimal(state);
    case 'operator':
      return inputOperator(state, action.operator);
    case 'equals':
      return evaluate(state);
    case 'clearEntry':
      return { ...state, display: '0', waitingForOperand: false };
    case 'backspace':
      return backspace(state);
  }
}

export function keyToAction(key: string): CalculatorAction | null {
  if (/^[0-9]$/.test(key)) {
    return { type: 'digit', digit: key };
  }

  switch (key) {
    case '.':
    case ',':
      return { type: 'decimal' };
    case '+':
      return { type: 'operator', operator: 'add' };
    case '-':
      return { type: 'operator', operator: 'subtract' };
    case '*':
    case 'x':
    case 'X':
      return { type: 'operator', operator: 'multiply' };
    case '/':
      return { type: 'operator', operator: 'divide' };
    case 'Enter':
    case '=':
      return { type: 'equals' };
    case 'Backspace':
      return { type: 'backspace' };
    case 'Delete':
      return { type: 'clearEntry' };
    case 'Escape':
      return { type: 'clearAll' };
    default:
      return null;
  }
}
