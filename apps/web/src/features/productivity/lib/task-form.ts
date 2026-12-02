import { z } from 'zod';
import type { Task, TaskInput } from '../../../types/task';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from './task-dates';

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Judul wajib diisi')
    .max(160, 'Judul maksimal 160 karakter'),
  description: z.string().trim().max(2000, 'Deskripsi maksimal 2000 karakter'),
  dueAt: z
    .string()
    .refine(
      (value) => value === '' || !Number.isNaN(new Date(value).getTime()),
      { message: 'Tenggat tidak valid' },
    ),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export function toFormValues(task: Task | null): TaskFormValues {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    dueAt: toDateTimeLocalValue(task?.dueAt ?? null),
  };
}

export function toTaskInput(values: TaskFormValues): TaskInput {
  return {
    title: values.title,
    description: values.description === '' ? null : values.description,
    dueAt: fromDateTimeLocalValue(values.dueAt),
  };
}
