import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../../components/feedback/ToastProvider';
import { ApiError } from '../../../lib/api/http';
import {
  createNote,
  deleteNote,
  listNotes,
  updateNote,
} from '../../../lib/api/notes';
import type { Note, NoteListResponse } from '../../../types/note';
import type { PageMeta } from '../../../types/pagination';
import { NotesPage } from './NotesPage';

vi.mock('../../../lib/api/notes', () => ({
  listNotes: vi.fn(),
  createNote: vi.fn(),
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
}));

function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    id: 'n1',
    title: 'Catatan Sprint',
    content: 'Menyiapkan modul produktivitas.',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-01T08:00:00.000Z',
    ...overrides,
  };
}

function listResponse(
  notes: Note[],
  meta: Partial<PageMeta> = {},
): NoteListResponse {
  return {
    data: notes,
    meta: {
      page: 1,
      limit: 12,
      total: notes.length,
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
        <NotesPage />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

async function renderLoaded() {
  renderPage();
  await screen.findByText('Catatan Sprint');
}

describe('NotesPage', () => {
  beforeEach(() => {
    vi.mocked(listNotes).mockReset();
    vi.mocked(createNote).mockReset();
    vi.mocked(updateNote).mockReset();
    vi.mocked(deleteNote).mockReset();
    vi.mocked(listNotes).mockResolvedValue(listResponse([makeNote()]));
  });

  it('menampilkan indikator memuat lalu daftar catatan', async () => {
    renderPage();
    expect(screen.getByRole('status')).toHaveTextContent(/memuat catatan/i);

    expect(await screen.findByText('Catatan Sprint')).toBeInTheDocument();
    expect(
      screen.getByText('Menyiapkan modul produktivitas.'),
    ).toBeInTheDocument();
    expect(screen.getByText('1 catatan')).toBeInTheDocument();
  });

  it('menampilkan pesan error dan tombol coba lagi saat gagal memuat', async () => {
    vi.mocked(listNotes)
      .mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR', 'Server down'))
      .mockResolvedValueOnce(listResponse([makeNote()]));

    renderPage();
    expect(
      await screen.findByText('Terjadi kesalahan. Silakan coba lagi.'),
    ).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }));
    expect(await screen.findByText('Catatan Sprint')).toBeInTheDocument();
  });

  it('menampilkan empty state saat belum ada catatan', async () => {
    vi.mocked(listNotes).mockResolvedValue(listResponse([]));
    renderPage();

    expect(await screen.findByText('Belum ada catatan')).toBeInTheDocument();
  });

  it('mencari catatan dan mereset pencarian', async () => {
    const user = userEvent.setup();
    await renderLoaded();

    vi.mocked(listNotes).mockResolvedValue(listResponse([]));
    const searchInput = screen.getByLabelText('Cari catatan');
    await user.type(searchInput, 'belanja');

    await waitFor(() => {
      expect(listNotes).toHaveBeenLastCalledWith({
        page: 1,
        limit: 12,
        search: 'belanja',
      });
    });

    expect(
      await screen.findByText('Catatan tidak ditemukan'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset pencarian' }));
    await waitFor(() => {
      expect(listNotes).toHaveBeenLastCalledWith({
        page: 1,
        limit: 12,
        search: '',
      });
    });
  });

  it('menambah catatan lewat dialog dan memvalidasi judul wajib', async () => {
    const user = userEvent.setup();
    vi.mocked(createNote).mockResolvedValue({
      data: makeNote({ id: 'n2', title: 'Ide Baru', content: 'Isi ide' }),
    });
    await renderLoaded();

    await user.click(screen.getByRole('button', { name: 'Tambah catatan' }));
    const dialog = screen.getByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: 'Simpan' }));
    expect(
      await within(dialog).findByText('Judul wajib diisi'),
    ).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Judul'), 'Ide Baru');
    await user.type(within(dialog).getByLabelText('Isi catatan'), 'Isi ide');
    await user.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await waitFor(() => {
      expect(createNote).toHaveBeenCalledWith({
        title: 'Ide Baru',
        content: 'Isi ide',
      });
    });
    expect(await screen.findByText('Catatan ditambahkan')).toBeInTheDocument();
  });

  it('mengubah catatan lewat dialog', async () => {
    const user = userEvent.setup();
    vi.mocked(updateNote).mockResolvedValue({
      data: makeNote({ title: 'Catatan Diubah' }),
    });
    await renderLoaded();

    await user.click(
      screen.getByRole('button', { name: 'Ubah catatan: Catatan Sprint' }),
    );
    const dialog = screen.getByRole('dialog');
    const titleInput = within(dialog).getByLabelText('Judul');
    expect(titleInput).toHaveValue('Catatan Sprint');

    await user.clear(titleInput);
    await user.type(titleInput, 'Catatan Diubah');
    await user.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await waitFor(() => {
      expect(updateNote).toHaveBeenCalledWith('n1', {
        title: 'Catatan Diubah',
        content: 'Menyiapkan modul produktivitas.',
      });
    });
    expect(await screen.findByText('Catatan diperbarui')).toBeInTheDocument();
  });

  it('menghapus catatan dengan konfirmasi dan mundur halaman bila halaman terakhir kosong', async () => {
    const user = userEvent.setup();
    vi.mocked(listNotes)
      .mockResolvedValueOnce(
        listResponse([makeNote()], { page: 1, total: 13, totalPages: 2 }),
      )
      .mockResolvedValueOnce(
        listResponse([makeNote()], { page: 2, total: 13, totalPages: 2 }),
      )
      .mockResolvedValue(
        listResponse([makeNote()], { page: 1, total: 12, totalPages: 1 }),
      );
    vi.mocked(deleteNote).mockResolvedValue(null);
    await renderLoaded();

    await user.click(screen.getByRole('button', { name: 'Berikutnya' }));
    await waitFor(() => {
      expect(listNotes).toHaveBeenLastCalledWith({
        page: 2,
        limit: 12,
        search: '',
      });
    });

    await user.click(
      screen.getByRole('button', { name: 'Hapus catatan: Catatan Sprint' }),
    );
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Hapus' }));

    await waitFor(() => {
      expect(deleteNote).toHaveBeenCalledWith('n1');
    });
    await waitFor(() => {
      expect(listNotes).toHaveBeenLastCalledWith({
        page: 1,
        limit: 12,
        search: '',
      });
    });
    expect(await screen.findByText('Catatan dihapus')).toBeInTheDocument();
  });
});
