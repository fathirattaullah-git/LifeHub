import { useState } from 'react';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { useToast } from '../../../components/feedback/useToast';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { getErrorMessage } from '../../../lib/api/error-message';
import type { Task } from '../../../types/task';
import { useDeleteTask } from '../hooks/useTasks';
import styles from './TaskDialogs.module.css';

interface DeleteTaskDialogProps {
  task: Task;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteTaskDialog({
  task,
  onClose,
  onDeleted,
}: DeleteTaskDialogProps) {
  const { showToast } = useToast();
  const deleteMutation = useDeleteTask();
  const [serverError, setServerError] = useState<string | null>(null);

  function requestClose() {
    if (!deleteMutation.isPending) onClose();
  }

  async function handleDelete() {
    setServerError(null);
    try {
      await deleteMutation.mutateAsync(task.id);
      showToast({ message: 'Tugas dihapus' });
      onDeleted();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Modal title="Hapus tugas?" onClose={requestClose}>
      <div className={styles.form}>
        {serverError && (
          <InlineAlert variant="error">{serverError}</InlineAlert>
        )}
        <p className={styles.text}>
          Tugas <strong>{task.title}</strong> akan dihapus permanen dan tidak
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
