import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../../components/feedback/ToastProvider';
import {
  createScheduleEvent,
  deleteScheduleEvent,
  listScheduleEvents,
  updateScheduleEvent,
} from '../../../lib/api/schedule';
import type { PageMeta } from '../../../types/pagination';
import type {
  ScheduleEvent,
  ScheduleListResponse,
} from '../../../types/schedule';
import { AuthContext, type AuthContextValue } from '../../auth/AuthContext';
import { SchedulePage } from './SchedulePage';

vi.mock('../../../lib/api/schedule', () => ({
  listScheduleEvents: vi.fn(),
  createScheduleEvent: vi.fn(),
  updateScheduleEvent: vi.fn(),
  deleteScheduleEvent: vi.fn(),
}));

function makeEvent(overrides: Partial<ScheduleEvent> = {}): ScheduleEvent {
  return {
    id: 's1',
    title: 'Rapat Mingguan',
    description: 'Evaluasi progres sprint.',
    startAt: '2026-12-10T02:00:00.000Z',
    endAt: '2026-12-10T03:00:00.000Z',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

function listResponse(
  events: ScheduleEvent[],
  meta: Partial<PageMeta> = {},
): ScheduleListResponse {
  return {
    data: events,
    meta: {
      page: 1,
      limit: 20,
      total: events.length,
      totalPages: 1,
      ...meta,
    },
  };
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const authValue: AuthContextValue = {
    status: 'authenticated',
    user: {
      id: 'u1',
      email: 'ani@contoh.com',
      displayName: 'Ani',
      timezone: 'Asia/Jakarta',
    },
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    updateUser: vi.fn(),
  };

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={authValue}>
        <ToastProvider>
          <SchedulePage />
        </ToastProvider>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe('SchedulePage', () => {
  beforeEach(() => {
    vi.mocked(listScheduleEvents).mockReset();
    vi.mocked(createScheduleEvent).mockReset();
    vi.mocked(updateScheduleEvent).mockReset();
    vi.mocked(deleteScheduleEvent).mockReset();
    vi.mocked(listScheduleEvents).mockResolvedValue(
      listResponse([makeEvent()]),
    );
  });

  it('menampilkan daftar agenda terkelompok menurut tanggal dan zona waktu pengguna', async () => {
    renderPage();
    expect(await screen.findByText('Rapat Mingguan')).toBeInTheDocument();
    expect(screen.getByText('Zona waktu: Asia/Jakarta')).toBeInTheDocument();
    expect(screen.getByText(/09[.:]00\s–\s10[.:]00/)).toBeInTheDocument();
  });

  it('memfilter agenda berdasarkan tanggal tertentu', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Rapat Mingguan');

    await user.click(
      screen.getByRole('radio', { name: 'Berdasarkan tanggal' }),
    );
    const dateInput = screen.getByLabelText('Tanggal');
    await user.clear(dateInput);
    await user.type(dateInput, '2026-12-10');

    await waitFor(() => {
      expect(listScheduleEvents).toHaveBeenLastCalledWith({
        page: 1,
        limit: 20,
        from: '2026-12-09T17:00:00.000Z',
        to: '2026-12-10T16:59:59.999Z',
      });
    });
  });

  it('menolak endAt <= startAt pada dialog dan menyimpan agenda baru yang valid', async () => {
    const user = userEvent.setup();
    vi.mocked(createScheduleEvent).mockResolvedValue({
      data: makeEvent({ id: 's2', title: 'Presentasi' }),
    });
    renderPage();
    await screen.findByText('Rapat Mingguan');

    await user.click(screen.getByRole('button', { name: 'Tambah agenda' }));
    const dialog = screen.getByRole('dialog');

    await user.type(within(dialog).getByLabelText('Judul'), 'Presentasi');
    const startInput = within(dialog).getByLabelText('Waktu mulai');
    const endInput = within(dialog).getByLabelText('Waktu selesai');

    await user.clear(startInput);
    await user.type(startInput, '2026-12-10T10:00');
    await user.type(endInput, '2026-12-10T09:00');
    await user.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    expect(
      await within(dialog).findByText(
        'Waktu selesai harus setelah waktu mulai',
      ),
    ).toBeInTheDocument();
    expect(createScheduleEvent).not.toHaveBeenCalled();

    await user.clear(endInput);
    await user.type(endInput, '2026-12-10T11:30');
    await user.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await waitFor(() => {
      expect(createScheduleEvent).toHaveBeenCalledWith({
        title: 'Presentasi',
        description: null,
        startAt: '2026-12-10T03:00:00.000Z',
        endAt: '2026-12-10T04:30:00.000Z',
      });
    });
    expect(await screen.findByText('Agenda ditambahkan')).toBeInTheDocument();
  });

  it('mengubah agenda lewat dialog', async () => {
    const user = userEvent.setup();
    vi.mocked(updateScheduleEvent).mockResolvedValue({
      data: makeEvent({ title: 'Rapat Diperbarui' }),
    });
    renderPage();
    await screen.findByText('Rapat Mingguan');

    await user.click(
      screen.getByRole('button', { name: 'Ubah agenda: Rapat Mingguan' }),
    );
    const editDialog = screen.getByRole('dialog');
    const titleInput = within(editDialog).getByLabelText('Judul');
    await user.clear(titleInput);
    await user.type(titleInput, 'Rapat Diperbarui');
    await user.click(
      within(editDialog).getByRole('button', { name: 'Simpan' }),
    );

    await waitFor(() => {
      expect(updateScheduleEvent).toHaveBeenCalled();
    });
    expect(await screen.findByText('Agenda diperbarui')).toBeInTheDocument();
  });

  it('menghapus agenda lewat dialog konfirmasi', async () => {
    const user = userEvent.setup();
    vi.mocked(deleteScheduleEvent).mockResolvedValue(null);
    renderPage();
    await screen.findByText('Rapat Mingguan');

    await user.click(
      screen.getByRole('button', { name: 'Hapus agenda: Rapat Mingguan' }),
    );
    const deleteDialog = screen.getByRole('dialog');
    await user.click(
      within(deleteDialog).getByRole('button', { name: 'Hapus' }),
    );

    await waitFor(() => {
      expect(deleteScheduleEvent).toHaveBeenCalledWith('s1');
    });
    expect(await screen.findByText('Agenda dihapus')).toBeInTheDocument();
  });
});
