import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getFinanceSummary } from '../../../lib/api/finance';
import { getHealth } from '../../../lib/api/health';
import { listNotes } from '../../../lib/api/notes';
import { listScheduleEvents } from '../../../lib/api/schedule';
import { listTasks } from '../../../lib/api/tasks';
import { AuthContext, type AuthContextValue } from '../../auth/AuthContext';
import { DashboardPage } from './DashboardPage';

vi.mock('../../../lib/api/health', () => ({
  getHealth: vi.fn(),
}));
vi.mock('../../../lib/api/tasks', () => ({
  listTasks: vi.fn(),
}));
vi.mock('../../../lib/api/notes', () => ({
  listNotes: vi.fn(),
}));
vi.mock('../../../lib/api/schedule', () => ({
  listScheduleEvents: vi.fn(),
}));
vi.mock('../../../lib/api/finance', () => ({
  getFinanceSummary: vi.fn(),
}));

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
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
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.mocked(getHealth).mockResolvedValue({ data: { status: 'ok' } });
    vi.mocked(listTasks).mockResolvedValue({
      data: [
        {
          id: 't1',
          title: 'Selesaikan laporan',
          description: null,
          dueAt: null,
          isCompleted: false,
          createdAt: '2026-12-08T00:00:00.000Z',
          updatedAt: '2026-12-08T00:00:00.000Z',
        },
      ],
      meta: { page: 1, limit: 3, total: 1, totalPages: 1 },
    });
    vi.mocked(listNotes).mockResolvedValue({
      data: [
        {
          id: 'n1',
          title: 'Catatan ide',
          content: 'Isi',
          createdAt: '2026-12-08T00:00:00.000Z',
          updatedAt: '2026-12-08T01:00:00.000Z',
        },
      ],
      meta: { page: 1, limit: 3, total: 1, totalPages: 1 },
    });
    vi.mocked(listScheduleEvents).mockResolvedValue({
      data: [],
      meta: { page: 1, limit: 3, total: 0, totalPages: 1 },
    });
    vi.mocked(getFinanceSummary).mockResolvedValue({
      data: {
        currency: 'IDR',
        totalIncome: '1000000.00',
        totalExpense: '250000.00',
        balance: '750000.00',
        transactionCount: 2,
        byCategory: [],
      },
    });
  });

  it('menampilkan sapaan, ringkasan tugas, keuangan, dan catatan', async () => {
    renderDashboard();

    expect(await screen.findByText(/Halo, Ani/)).toBeInTheDocument();
    expect(await screen.findByText('Selesaikan laporan')).toBeInTheDocument();
    expect(await screen.findByText('Rp 750.000')).toBeInTheDocument();
    expect(await screen.findByText('Catatan ide')).toBeInTheDocument();
    expect(
      await screen.findByText('Belum ada agenda mendatang.'),
    ).toBeInTheDocument();
  });

  it('memfilter shortcut fitur berdasarkan kata kunci pencarian', async () => {
    const user = userEvent.setup();
    renderDashboard();

    const search = screen.getByLabelText('Cari fitur');
    await user.type(search, 'kalkulator');

    expect(screen.getByText('Kalkulator')).toBeInTheDocument();
    expect(screen.queryByText('Keuangan')).not.toBeInTheDocument();
  });
});
