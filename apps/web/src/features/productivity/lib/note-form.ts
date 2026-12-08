import { z } from 'zod';
import type { Note, NoteInput } from '../../../types/note';

export const noteFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Judul wajib diisi')
    .max(160, 'Judul maksimal 160 karakter'),
  content: z.string().max(20000, 'Isi catatan maksimal 20.000 karakter'),
});

export type NoteFormValues = z.infer<typeof noteFormSchema>;

export function toNoteFormValues(note: Note | null): NoteFormValues {
  return {
    title: note?.title ?? '',
    content: note?.content ?? '',
  };
}

export function toNoteInput(values: NoteFormValues): NoteInput {
  return {
    title: values.title,
    content: values.content,
  };
}
