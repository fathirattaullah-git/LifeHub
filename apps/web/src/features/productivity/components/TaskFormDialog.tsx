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
import type { Task } from '../../../types/task';
import { useCreateTask, useUpdateTask } from '../hooks/useTasks';
import {
  taskFormSchema,
  toFormValues,
  toTaskInput,
  type TaskFormValues,
} from '../lib/task-form';
import styles from './TaskDialogs.module.css';

interface TaskFormDialogProps {
  /** null berarti membuat tugas baru. */
  task: Task | null;
  onClose: () => void;
}

export function TaskFormDialog({ task, onClose }: TaskFormDialogProps) {
  const { showToast } = useToast();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: toFormValues(task),
  });

  function requestClose() {
    if (!isSubmitting) onClose();
  }

  async function onSubmit(values: TaskFormValues) {
    setServerError(null);
    const input = toTaskInput(values);

    try {
      if (task) {
        await updateMutation.mutateAsync({ id: task.id, body: input });
        showToast({ message: 'Tugas diperbarui' });
      } else {
        await createMutation.mutateAsync(input);
        showToast({ message: 'Tugas ditambahkan' });
      }
      onClose();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Modal title={task ? 'Ubah tugas' : 'Tambah tugas'} onClose={requestClose}>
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
          label="Deskripsi"
          rows={4}
          hint="Opsional, maksimal 2000 karakter."
          error={errors.description?.message}
          {...register('description')}
        />
        <Input
          label="Tenggat"
          type="datetime-local"
          hint="Opsional."
          error={errors.dueAt?.message}
          {...register('dueAt')}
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
