import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../../components/feedback/ToastProvider';
import { ApiError } from '../../../lib/api/http';
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
} from '../../../lib/api/tasks';
import type { PageMeta, Task, TaskListResponse } from '../../../types/task';
import { TasksPage } from './TasksPage';

vi.mock('../../../lib/api/tasks', () => ({
  listTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 't1',
    title: 'Belajar NestJS',
    description: null,
    dueAt: null,
    isCompleted: false,
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-01T00:00:00.000Z',
    ...overrides,
  };
}

function listResponse(
  tasks: Task[],
  meta: Partial<PageMeta> = {},
): TaskListResponse {
  return {
    data: tasks,
    meta: {
      page: 1,
      limit: 10,
      total: tasks.length,
      totalPages: 1,
      ...meta,
    },
  };
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <TasksPage />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

async function renderLoaded() {
  renderPage();
  await screen.findByText('Belajar NestJS');
}

describe('TasksPage', () => {
  beforeEach(() => {
    vi.mocked(listTasks).mockReset();
    vi.mocked(createTask).mockReset();
    vi.mocked(updateTask).mockReset();
    vi.mocked(deleteTask).mockReset();
    vi.mocked(listTasks).mockResolvedValue(listResponse([makeTask()]));
  });

  it('menampilkan indikator memuat lalu daftar tugas', async () => {
    renderPage();

    expect(screen.getByText('Memuat tugas...')).toBeInTheDocument();
    expect(await screen.findByText('Belajar NestJS')).toBeInTheDocument();
  });

  it('menampilkan keadaan kosong dengan tindakan menambah tugas', async () => {
    vi.mocked(listTasks).mockResolvedValue(listResponse([]));
    renderPage();

    expect(await screen.findByText('Belum ada tugas')).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: 'Tambah tugas' }),
    ).toHaveLength(2);
  });

  it('menampilkan error dan bisa mencoba lagi', async () => {
    vi.mocked(listTasks)
      .mockRejectedValueOnce(new ApiError(500, 'x', 'INTERNAL_ERROR'))
      .mockResolvedValue(listResponse([makeTask()]));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Terjadi kesalahan',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));

    expect(await screen.findByText('Belajar NestJS')).toBeInTheDocument();
  });

  it('meminta data sesuai filter status', async () => {
    await renderLoaded();

    await userEvent.click(screen.getByLabelText('Aktif'));

    await waitFor(() =>
      expect(listTasks).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'active', page: 1 }),
      ),
    );
  });

  it('meminta data sesuai urutan yang dipilih', async () => {
    await renderLoaded();

    await userEvent.selectOptions(
      screen.getByLabelText('Urutkan'),
      'dueAt:asc',
    );

    await waitFor(() =>
      expect(listTasks).toHaveBeenLastCalledWith(
        expect.objectContaining({ sortBy: 'dueAt', order: 'asc' }),
      ),
    );
  });

  it('berpindah halaman', async () => {
    vi.mocked(listTasks).mockResolvedValue(
      listResponse([makeTask()], { total: 25, totalPages: 3 }),
    );
    await renderLoaded();

    expect(screen.getByText('Halaman 1 dari 3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Berikutnya' }));

    await waitFor(() =>
      expect(listTasks).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 2 }),
      ),
    );
  });

  it('menandai tugas selesai dan menampilkan notifikasi', async () => {
    vi.mocked(updateTask).mockResolvedValue({
      data: makeTask({ isCompleted: true }),
    });
    await renderLoaded();

    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Belajar NestJS' }),
    );

    await waitFor(() =>
      expect(updateTask).toHaveBeenCalledWith('t1', { isCompleted: true }),
    );
    expect(
      await screen.findByText('Tugas ditandai selesai'),
    ).toBeInTheDocument();
  });

  it('menambah tugas lewat dialog', async () => {
    vi.mocked(createTask).mockResolvedValue({
      data: makeTask({ id: 't2', title: 'Tugas baru' }),
    });
    await renderLoaded();

    await userEvent.click(screen.getByRole('button', { name: 'Tambah tugas' }));
    const dialog = await screen.findByRole('dialog', { name: 'Tambah tugas' });
    await userEvent.type(
      within(dialog).getByLabelText('Judul'),
      '  Tugas baru  ',
    );
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Simpan' }),
    );

    await waitFor(() =>
      expect(createTask).toHaveBeenCalledWith({
        title: 'Tugas baru',
        description: null,
        dueAt: null,
      }),
    );
    expect(await screen.findByText('Tugas ditambahkan')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('menolak judul kosong tanpa memanggil server', async () => {
    await renderLoaded();

    await userEvent.click(screen.getByRole('button', { name: 'Tambah tugas' }));
    const dialog = await screen.findByRole('dialog', { name: 'Tambah tugas' });
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Simpan' }),
    );

    expect(
      await within(dialog).findByText('Judul wajib diisi'),
    ).toBeInTheDocument();
    expect(createTask).not.toHaveBeenCalled();
  });

  it('mengubah tugas dengan nilai awal dari tugas itu', async () => {
    vi.mocked(updateTask).mockResolvedValue({
      data: makeTask({ title: 'Judul baru' }),
    });
    await renderLoaded();

    await userEvent.click(
      screen.getByRole('button', { name: 'Ubah tugas: Belajar NestJS' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Ubah tugas' });
    const titleInput = within(dialog).getByLabelText('Judul');
    expect(titleInput).toHaveValue('Belajar NestJS');

    await userEvent.clear(titleInput);
    await userEvent.type(titleInput, 'Judul baru');
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Simpan' }),
    );

    await waitFor(() =>
      expect(updateTask).toHaveBeenCalledWith('t1', {
        title: 'Judul baru',
        description: null,
        dueAt: null,
      }),
    );
    expect(await screen.findByText('Tugas diperbarui')).toBeInTheDocument();
  });

  it('meminta konfirmasi sebelum menghapus, lalu menghapus', async () => {
    vi.mocked(deleteTask).mockResolvedValue(null);
    await renderLoaded();

    await userEvent.click(
      screen.getByRole('button', { name: 'Hapus tugas: Belajar NestJS' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Hapus tugas?' });
    expect(deleteTask).not.toHaveBeenCalled();

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Hapus' }),
    );

    await waitFor(() => expect(deleteTask).toHaveBeenCalledWith('t1'));
    expect(await screen.findByText('Tugas dihapus')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('batal menghapus tidak memanggil server', async () => {
    await renderLoaded();

    await userEvent.click(
      screen.getByRole('button', { name: 'Hapus tugas: Belajar NestJS' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Hapus tugas?' });
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Batal' }),
    );

    expect(deleteTask).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('mempertahankan data dan menampilkan error bila penghapusan gagal', async () => {
    vi.mocked(deleteTask).mockRejectedValue(
      new ApiError(500, 'x', 'INTERNAL_ERROR'),
    );
    await renderLoaded();

    await userEvent.click(
      screen.getByRole('button', { name: 'Hapus tugas: Belajar NestJS' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Hapus tugas?' });
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Hapus' }),
    );

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Terjadi kesalahan',
    );
    expect(
      within(screen.getByRole('list')).getByText('Belajar NestJS'),
    ).toBeInTheDocument();
  });
});
