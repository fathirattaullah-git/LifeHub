import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { useToast } from '../../../components/feedback/useToast';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { Textarea } from '../../../components/ui/Textarea';
import { getErrorMessage } from '../../../lib/api/error-message';
import type { ScheduleEvent } from '../../../types/schedule';
import {
  useCreateScheduleEvent,
  useUpdateScheduleEvent,
} from '../hooks/useSchedule';
import {
  createScheduleFormSchema,
  toScheduleEventInput,
  toScheduleFormValues,
  type ScheduleFormValues,
} from '../lib/schedule-form';
import styles from './TaskDialogs.module.css';

interface ScheduleFormDialogProps {
  /** null berarti membuat agenda baru. */
  event: ScheduleEvent | null;
  timeZone: string;
  defaultDateKey?: string;
  onClose: () => void;
}

export function ScheduleFormDialog({
  event,
  timeZone,
  defaultDateKey,
  onClose,
}: ScheduleFormDialogProps) {
  const { showToast } = useToast();
  const createMutation = useCreateScheduleEvent();
  const updateMutation = useUpdateScheduleEvent();
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => createScheduleFormSchema(timeZone), [timeZone]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toScheduleFormValues(event, timeZone, defaultDateKey),
  });

  function requestClose() {
    if (!isSubmitting) onClose();
  }

  async function onSubmit(values: ScheduleFormValues) {
    setServerError(null);
    const input = toScheduleEventInput(values, timeZone);

    try {
      if (event) {
        await updateMutation.mutateAsync({ id: event.id, body: input });
        showToast({ message: 'Agenda diperbarui' });
      } else {
        await createMutation.mutateAsync(input);
        showToast({ message: 'Agenda ditambahkan' });
      }
      onClose();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <Modal
      title={event ? 'Ubah agenda' : 'Tambah agenda'}
      onClose={requestClose}
    >
      <form
        className={styles.form}
        noValidate
        onSubmit={(submitEvent) => {
          void handleSubmit(onSubmit)(submitEvent);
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
        <Input
          label="Waktu mulai"
          type="datetime-local"
          hint={`Zona waktu: ${timeZone}`}
          error={errors.startAt?.message}
          {...register('startAt')}
        />
        <Input
          label="Waktu selesai"
          type="datetime-local"
          hint="Opsional, harus setelah waktu mulai."
          error={errors.endAt?.message}
          {...register('endAt')}
        />
        <Textarea
          label="Deskripsi"
          rows={3}
          hint="Opsional, maksimal 2000 karakter."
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
