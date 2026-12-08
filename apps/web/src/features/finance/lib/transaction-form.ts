import { z } from 'zod';
import type { Transaction, TransactionInput } from '../../../types/finance';
import { getTodayYmd } from './currency';

const AMOUNT_REGEX = /^\d{1,12}([.,]\d{1,2})?$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function normalizeAmount(value: string): string {
  return value.trim().replace(',', '.');
}

function isPositiveAmount(value: string): boolean {
  const normalized = normalizeAmount(value);
  if (!AMOUNT_REGEX.test(normalized)) return false;
  const [whole, frac = ''] = normalized.split('.');
  const cents = BigInt(whole) * 100n + BigInt(frac.padEnd(2, '0'));
  return cents > 0n;
}

export const transactionFormSchema = z.object({
  type: z.enum(['income', 'expense'], {
    error: 'Pilih tipe transaksi',
  }),
  amount: z
    .string()
    .trim()
    .min(1, 'Nominal wajib diisi')
    .refine(isPositiveAmount, {
      message:
        'Nominal harus lebih dari 0 dan maksimal 2 angka desimal (contoh: 50000)',
    }),
  category: z
    .string()
    .trim()
    .min(1, 'Kategori wajib dipilih')
    .max(60, 'Kategori maksimal 60 karakter'),
  transactionDate: z
    .string()
    .trim()
    .regex(DATE_REGEX, 'Tanggal transaksi wajib diisi'),
  description: z.string().trim().max(500, 'Catatan maksimal 500 karakter'),
});

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;

export function toTransactionFormValues(
  transaction: Transaction | null,
): TransactionFormValues {
  const rawAmount = transaction?.amount ?? '';
  const displayAmount = rawAmount.endsWith('.00')
    ? rawAmount.slice(0, -3)
    : rawAmount;

  return {
    type: transaction?.type ?? 'expense',
    amount: displayAmount,
    category: transaction?.category ?? 'makanan',
    transactionDate: transaction?.transactionDate ?? getTodayYmd(),
    description: transaction?.description ?? '',
  };
}

export function toTransactionInput(
  values: TransactionFormValues,
): TransactionInput {
  return {
    type: values.type,
    amount: normalizeAmount(values.amount),
    category: values.category,
    transactionDate: values.transactionDate,
    description: values.description === '' ? null : values.description,
  };
}
