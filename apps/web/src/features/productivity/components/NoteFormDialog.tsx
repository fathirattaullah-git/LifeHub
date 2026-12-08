import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { useToast } from '../../../components/feedback/useToast';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { Textarea } from '../../../components/ui/Textarea';
import { getErrorMessage } from '../../../lib/api/error-message';
import type { Note } from '../../../types/note';
import { useCreateNote, useUpdateNote } from '../hooks/useNotes';
import {
  noteFormSchema,
  toNoteFormValues,
  toNoteInput,
  type NoteFormValues,
} from '../lib/note-form';
import styles from './TaskDialogs.module.css';

interface NoteFormDialogProps {
  /** null berarti membuat catatan baru. */
  note: Note | null;
  onClose: () => void;
}

export function NoteFormDialog({ note, onClose }: NoteFormDialogProps) {
  const { showToast } = useToast();
  const createMutation = useCreateNote();
  const updateMutation = useUpdateNote();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NoteFormValues>({
    resolver: zodResolver(noteFormSchema),
    defaultValues: toNoteFormValues(note),
  });

  function requestClose() {
    if (!isSubmitting) onClose();
  }

  async function onSubmit(values: NoteFormValues) {
    setServerError(null);
    const input = toNoteInput(values);

    try {
      if (note) {
        await updateMutation.mutateAsync({ id: note.id, body: input });
        showToast({ message: 'Catatan diperbarui' });
      } else {
        await createMutation.mutateAsync(input);
        showToast({ message: 'Catatan ditambahkan' });
      }
      onClose();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Modal
      title={note ? 'Ubah catatan' : 'Tambah catatan'}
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
        <Input
          label="Judul"
          data-autofocus=""
          autoComplete="off"
          error={errors.title?.message}
          {...register('title')}
        />
        <Textarea
          label="Isi catatan"
          rows={6}
          hint="Opsional, maksimal 20.000 karakter."
          error={errors.content?.message}
          {...register('content')}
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
