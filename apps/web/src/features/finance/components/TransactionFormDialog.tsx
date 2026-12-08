import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { useToast } from '../../../components/feedback/useToast';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { Select } from '../../../components/ui/Select';
import { Textarea } from '../../../components/ui/Textarea';
import { getErrorMessage } from '../../../lib/api/error-message';
import type { Transaction } from '../../../types/finance';
import {
  useCreateTransaction,
  useUpdateTransaction,
} from '../hooks/useFinance';
import { FINANCE_CATEGORIES } from '../lib/currency';
import {
  toTransactionFormValues,
  toTransactionInput,
  transactionFormSchema,
  type TransactionFormValues,
} from '../lib/transaction-form';
import styles from './FinanceDialogs.module.css';

interface TransactionFormDialogProps {
  /** null berarti mencatat transaksi baru. */
  transaction: Transaction | null;
  onClose: () => void;
}

const TYPE_OPTIONS = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

const CATEGORY_OPTIONS = FINANCE_CATEGORIES.map((item) => ({
  value: item.value,
  label: item.label,
}));

export function TransactionFormDialog({
  transaction,
  onClose,
}: TransactionFormDialogProps) {
  const { showToast } = useToast();
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();
  const [serverError, setServerError] = useState<string | null>(null);

  const defaultValues = toTransactionFormValues(transaction);
  const categoryOptions = CATEGORY_OPTIONS.some(
    (item) => item.value === defaultValues.category,
  )
    ? CATEGORY_OPTIONS
    : [
        { value: defaultValues.category, label: defaultValues.category },
        ...CATEGORY_OPTIONS,
      ];

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues,
  });

  function requestClose() {
    if (!isSubmitting) onClose();
  }

  async function onSubmit(values: TransactionFormValues) {
    setServerError(null);
    const input = toTransactionInput(values);

    try {
      if (transaction) {
        await updateMutation.mutateAsync({ id: transaction.id, body: input });
        showToast({ message: 'Transaksi diperbarui' });
      } else {
        await createMutation.mutateAsync(input);
        showToast({ message: 'Transaksi ditambahkan' });
      }
      onClose();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Modal
      title={transaction ? 'Ubah transaksi' : 'Tambah transaksi'}
      onClose={requestClose}
    >
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
      >
        {serverError && (
          <InlineAlert variant="error">{serverError}</InlineAlert>
        )}
        <Select
          label="Tipe"
          options={TYPE_OPTIONS}
          error={errors.type?.message}
          {...register('type')}
        />
        <Input
          label="Nominal (IDR)"
          type="text"
          inputMode="decimal"
          data-autofocus=""
          autoComplete="off"
          placeholder="50000"
          hint="Masukkan angka positif dalam Rupiah (contoh: 50000 atau 12500.50)."
          error={errors.amount?.message}
          {...register('amount')}
        />
        <Select
          label="Kategori"
          options={categoryOptions}
          error={errors.category?.message}
          {...register('category')}
        />
        <Input
          label="Tanggal transaksi"
          type="date"
          error={errors.transactionDate?.message}
          {...register('transactionDate')}
        />
        <Textarea
          label="Catatan"
          rows={3}
          hint="Opsional, maksimal 500 karakter."
          error={errors.description?.message}
          {...register('description')}
        />
        <div className={styles.actions}>
          <Button
            variant="secondary"
            disabled={isSubmitting}
            onClick={requestClose}
          >
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Simpan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
