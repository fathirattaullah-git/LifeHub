import { useState } from 'react';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { useToast } from '../../../components/feedback/useToast';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { getErrorMessage } from '../../../lib/api/error-message';
import type { Transaction } from '../../../types/finance';
import { useDeleteTransaction } from '../hooks/useFinance';
import { formatIdrDecimal, getCategoryLabel } from '../lib/currency';
import styles from './FinanceDialogs.module.css';

interface DeleteTransactionDialogProps {
  transaction: Transaction;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteTransactionDialog({
  transaction,
  onClose,
  onDeleted,
}: DeleteTransactionDialogProps) {
  const { showToast } = useToast();
  const deleteMutation = useDeleteTransaction();
  const [serverError, setServerError] = useState<string | null>(null);

  function requestClose() {
    if (!deleteMutation.isPending) onClose();
  }

  async function handleDelete() {
    setServerError(null);
    try {
      await deleteMutation.mutateAsync(transaction.id);
      showToast({ message: 'Transaksi dihapus' });
      onDeleted();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Modal title="Hapus transaksi?" onClose={requestClose}>
      <div className={styles.form}>
        {serverError && (
          <InlineAlert variant="error">{serverError}</InlineAlert>
        )}
        <p className={styles.text}>
          Transaksi{' '}
          <strong>
            {getCategoryLabel(transaction.category)} (
            {formatIdrDecimal(transaction.amount)})
          </strong>{' '}
          akan dihapus permanen dan tidak bisa dikembalikan.
        </p>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            data-autofocus=""
            disabled={deleteMutation.isPending}
            onClick={requestClose}
          >
            Batal
          </Button>
          <Button
            variant="danger"
            isLoading={deleteMutation.isPending}
            onClick={() => {
              void handleDelete();
            }}
          >
            Hapus
          </Button>
        </div>
      </div>
    </Modal>
  );
}
