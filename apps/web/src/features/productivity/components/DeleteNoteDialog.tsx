import { useState } from 'react';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { useToast } from '../../../components/feedback/useToast';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { getErrorMessage } from '../../../lib/api/error-message';
import type { Note } from '../../../types/note';
import { useDeleteNote } from '../hooks/useNotes';
import styles from './TaskDialogs.module.css';

interface DeleteNoteDialogProps {
  note: Note;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteNoteDialog({
  note,
  onClose,
  onDeleted,
}: DeleteNoteDialogProps) {
  const { showToast } = useToast();
  const deleteMutation = useDeleteNote();
  const [serverError, setServerError] = useState<string | null>(null);

  function requestClose() {
    if (!deleteMutation.isPending) onClose();
  }

  async function handleDelete() {
    setServerError(null);
    try {
      await deleteMutation.mutateAsync(note.id);
      showToast({ message: 'Catatan dihapus' });
      onDeleted();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Modal title="Hapus catatan?" onClose={requestClose}>
      <div className={styles.form}>
        {serverError && (
          <InlineAlert variant="error">{serverError}</InlineAlert>
        )}
        <p className={styles.text}>
          Catatan <strong>{note.title}</strong> akan dihapus permanen dan tidak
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
