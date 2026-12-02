import { describe, expect, it } from 'vitest';
import { taskFormSchema, toFormValues, toTaskInput } from './task-form';

const valid = { title: 'Belajar', description: '', dueAt: '' };

describe('taskFormSchema', () => {
  it('menerima data valid dan memangkas spasi', () => {
    const result = taskFormSchema.safeParse({
      ...valid,
      title: '  Belajar NestJS  ',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Belajar NestJS');
    }
  });

  it('menolak judul kosong atau terlalu panjang', () => {
    expect(taskFormSchema.safeParse({ ...valid, title: '   ' }).success).toBe(
      false,
    );
    expect(
      taskFormSchema.safeParse({ ...valid, title: 'a'.repeat(161) }).success,
    ).toBe(false);
  });

  it('menolak deskripsi yang terlalu panjang', () => {
    expect(
      taskFormSchema.safeParse({ ...valid, description: 'a'.repeat(2001) })
        .success,
    ).toBe(false);
  });

  it('menolak tenggat yang tidak valid tetapi menerima kosong', () => {
    expect(taskFormSchema.safeParse({ ...valid, dueAt: 'besok' }).success).toBe(
      false,
    );
    expect(taskFormSchema.safeParse({ ...valid, dueAt: '' }).success).toBe(
      true,
    );
    expect(
      taskFormSchema.safeParse({ ...valid, dueAt: '2026-12-01T09:00' }).success,
    ).toBe(true);
  });
});

describe('toTaskInput dan toFormValues', () => {
  it('mengubah isian kosong menjadi null', () => {
    expect(toTaskInput(valid)).toEqual({
      title: 'Belajar',
      description: null,
      dueAt: null,
    });
  });

  it('menyiapkan nilai awal form kosong untuk tugas baru', () => {
    expect(toFormValues(null)).toEqual({
      title: '',
      description: '',
      dueAt: '',
    });
  });

  it('menyiapkan nilai awal dari tugas yang diubah', () => {
    const values = toFormValues({
      id: 't1',
      title: 'Judul',
      description: 'Isi',
      dueAt: null,
      isCompleted: false,
      createdAt: '2026-11-01T00:00:00.000Z',
      updatedAt: '2026-11-01T00:00:00.000Z',
    });

    expect(values).toEqual({ title: 'Judul', description: 'Isi', dueAt: '' });
  });
});
