import { useState } from 'react';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { useToast } from '../../../components/feedback/useToast';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { getErrorMessage } from '../../../lib/api/error-message';
import type { ScheduleEvent } from '../../../types/schedule';
import { useDeleteScheduleEvent } from '../hooks/useSchedule';
import styles from './TaskDialogs.module.css';

interface DeleteScheduleDialogProps {
  event: ScheduleEvent;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteScheduleDialog({
  event,
  onClose,
  onDeleted,
}: DeleteScheduleDialogProps) {
  const { showToast } = useToast();
  const deleteMutation = useDeleteScheduleEvent();
  const [serverError, setServerError] = useState<string | null>(null);

  function requestClose() {
    if (!deleteMutation.isPending) onClose();
  }

  async function handleDelete() {
    setServerError(null);
    try {
      await deleteMutation.mutateAsync(event.id);
      showToast({ message: 'Agenda dihapus' });
      onDeleted();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Modal title="Hapus agenda?" onClose={requestClose}>
      <div className={styles.form}>
        {serverError && (
          <InlineAlert variant="error">{serverError}</InlineAlert>
        )}
        <p className={styles.text}>
          Agenda <strong>{event.title}</strong> akan dihapus permanen dan tidak
          bisa dikembalikan.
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
