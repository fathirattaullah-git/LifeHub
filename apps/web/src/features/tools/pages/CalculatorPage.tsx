import { useEffect, useReducer } from 'react';
import { Card } from '../../../components/ui/Card';
import { PageHeader } from '../../../components/ui/PageHeader';
import {
  OPERATOR_LABELS,
  OPERATOR_SYMBOLS,
  calculatorReducer,
  formatCalculatorDisplay,
  initialCalculatorState,
  keyToAction,
  type CalculatorAction,
  type Operator,
} from '../lib/calculator';
import styles from './CalculatorPage.module.css';

interface KeyDef {
  label: string;
  ariaLabel: string;
  action: CalculatorAction;
  variant: 'digit' | 'operator' | 'function' | 'equals';
  wide?: boolean;
}

const digitKey = (digit: string): KeyDef => ({
  label: digit,
  ariaLabel: digit,
  action: { type: 'digit', digit },
  variant: 'digit',
});

const operatorKey = (operator: Operator): KeyDef => ({
  label: OPERATOR_SYMBOLS[operator],
  ariaLabel: OPERATOR_LABELS[operator],
  action: { type: 'operator', operator },
  variant: 'operator',
});

const KEYS: KeyDef[] = [
  {
    label: 'AC',
    ariaLabel: 'Hapus semua',
    action: { type: 'clearAll' },
    variant: 'function',
  },
  {
    label: 'C',
    ariaLabel: 'Hapus input',
    action: { type: 'clearEntry' },
    variant: 'function',
  },
  {
    label: '⌫',
    ariaLabel: 'Hapus satu digit',
    action: { type: 'backspace' },
    variant: 'function',
  },
  operatorKey('divide'),
  digitKey('7'),
  digitKey('8'),
  digitKey('9'),
  operatorKey('multiply'),
  digitKey('4'),
  digitKey('5'),
  digitKey('6'),
  operatorKey('subtract'),
  digitKey('1'),
  digitKey('2'),
  digitKey('3'),
  operatorKey('add'),
  { ...digitKey('0'), wide: true },
  {
    label: ',',
    ariaLabel: 'Koma desimal',
    action: { type: 'decimal' },
    variant: 'digit',
  },
  {
    label: '=',
    ariaLabel: 'Sama dengan',
    action: { type: 'equals' },
    variant: 'equals',
  },
];

export function CalculatorPage() {
  const [state, dispatch] = useReducer(
    calculatorReducer,
    initialCalculatorState,
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target;
      if (target instanceof HTMLElement) {
        // Jangan mengganggu kolom isian.
        if (
          target.closest('input, textarea, select, [contenteditable="true"]')
        ) {
          return;
        }
        // Enter pada tombol yang sedang fokus berarti menekan tombol itu.
        if (event.key === 'Enter' && target.closest('button, a')) {
          return;
        }
      }

      const action = keyToAction(event.key);
      if (!action) return;

      event.preventDefault();
      dispatch(action);
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <PageHeader
        title="Kalkulator"
        description="Hitung tambah, kurang, kali, dan bagi."
      />
      <Card className={styles.card}>
        <div className={styles.screen}>
          <p className={styles.expression}>{state.expression || '\u00a0'}</p>
          <output
            className={`${styles.display} ${state.error ? styles.displayError : ''}`}
            aria-live="polite"
            aria-atomic="true"
          >
            {formatCalculatorDisplay(state)}
          </output>
        </div>

        <div className={styles.keypad}>
          {KEYS.map((key) => (
            <button
              key={key.ariaLabel}
              type="button"
              className={[
                styles.key,
                styles[key.variant],
                key.wide ? styles.wide : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-label={key.ariaLabel}
              onClick={() => dispatch(key.action)}
            >
              {key.label}
            </button>
          ))}
        </div>

        <p className={styles.hint}>
          Keyboard: angka, + − * /, koma, Enter untuk hasil, Backspace menghapus
          satu digit, Delete untuk C, Esc untuk AC.
        </p>
      </Card>
    </>
  );
}
