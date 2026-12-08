import { z } from 'zod';
import type {
  ScheduleEvent,
  ScheduleEventInput,
} from '../../../types/schedule';
import {
  fromDateTimeLocalInZone,
  toDateTimeLocalInZone,
} from './schedule-dates';

export function createScheduleFormSchema(timeZone?: string | null) {
  return z
    .object({
      title: z
        .string()
        .trim()
        .min(1, 'Judul wajib diisi')
        .max(160, 'Judul maksimal 160 karakter'),
      description: z
        .string()
        .trim()
        .max(2000, 'Deskripsi maksimal 2000 karakter'),
      startAt: z
        .string()
        .min(1, 'Waktu mulai wajib diisi')
        .refine((value) => fromDateTimeLocalInZone(value, timeZone) !== null, {
          message: 'Waktu mulai tidak valid',
        }),
      endAt: z
        .string()
        .refine(
          (value) =>
            value === '' || fromDateTimeLocalInZone(value, timeZone) !== null,
          { message: 'Waktu selesai tidak valid' },
        ),
    })
    .superRefine((values, ctx) => {
      if (!values.endAt) return;
      const startIso = fromDateTimeLocalInZone(values.startAt, timeZone);
      const endIso = fromDateTimeLocalInZone(values.endAt, timeZone);
      if (
        startIso &&
        endIso &&
        new Date(endIso).getTime() <= new Date(startIso).getTime()
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['endAt'],
          message: 'Waktu selesai harus setelah waktu mulai',
        });
      }
    });
}

export interface ScheduleFormValues {
  title: string;
  description: string;
  startAt: string;
  endAt: string;
}

export function toScheduleFormValues(
  event: ScheduleEvent | null,
  timeZone?: string | null,
  defaultDateKey?: string,
): ScheduleFormValues {
  const defaultStart = defaultDateKey ? `${defaultDateKey}T09:00` : '';
  return {
    title: event?.title ?? '',
    description: event?.description ?? '',
    startAt: event
      ? toDateTimeLocalInZone(event.startAt, timeZone)
      : defaultStart,
    endAt: event ? toDateTimeLocalInZone(event.endAt, timeZone) : '',
  };
}

export function toScheduleEventInput(
  values: ScheduleFormValues,
  timeZone?: string | null,
): ScheduleEventInput {
  const startAt = fromDateTimeLocalInZone(values.startAt, timeZone);
  if (!startAt) {
    throw new Error('Waktu mulai tidak valid');
  }
  return {
    title: values.title,
    description: values.description === '' ? null : values.description,
    startAt,
    endAt:
      values.endAt === ''
        ? null
        : fromDateTimeLocalInZone(values.endAt, timeZone),
  };
}
