import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import {
  AuthContext,
  type AuthContextValue,
} from '../../features/auth/AuthContext';
import { routes } from './router';

vi.mock('../../lib/api/health', () => ({
  getHealth: vi.fn().mockResolvedValue({ data: { status: 'ok' } }),
}));

vi.mock('../../lib/api/tasks', () => ({
  listTasks: vi.fn().mockResolvedValue({
    data: [],
    meta: { page: 1, limit: 3, total: 0, totalPages: 1 },
  }),
}));

vi.mock('../../lib/api/notes', () => ({
  listNotes: vi.fn().mockResolvedValue({
    data: [],
    meta: { page: 1, limit: 3, total: 0, totalPages: 1 },
  }),
}));

vi.mock('../../lib/api/schedule', () => ({
  listScheduleEvents: vi.fn().mockResolvedValue({
    data: [],
    meta: { page: 1, limit: 3, total: 0, totalPages: 1 },
  }),
}));

vi.mock('../../lib/api/finance', () => ({
  listTransactions: vi.fn().mockResolvedValue({
    data: [],
    meta: { page: 1, limit: 15, total: 0, totalPages: 1 },
  }),
  getFinanceSummary: vi.fn().mockResolvedValue({
    data: {
      currency: 'IDR',
      totalIncome: '0.00',
      totalExpense: '0.00',
      balance: '0.00',
      transactionCount: 0,
      byCategory: [],
    },
  }),
}));

const user = {
  id: 'u1',
  email: 'ani@contoh.com',
  displayName: 'Ani',
  timezone: 'Asia/Jakarta',
};

function renderAt(path: string, auth: Partial<AuthContextValue> = {}) {
  const value: AuthContextValue = {
    status: 'unauthenticated',
    user: null,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    updateUser: vi.fn(),
    ...auth,
  };
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={value}>
        <RouterProvider router={router} />
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

const signedIn: Partial<AuthContextValue> = { status: 'authenticated', user };

describe('routes', () => {
  it('menampilkan landing page di /', async () => {
    renderAt('/');

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      /kebutuhan digital harianmu/i,
    );
  });

  it('mengalihkan halaman privat ke login bila belum masuk', async () => {
    renderAt('/tools');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Masuk' }),
    ).toBeInTheDocument();
  });

  it('menampilkan halaman privat bila sudah masuk', async () => {
    renderAt('/tools', signedIn);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tools Center' }),
    ).toBeInTheDocument();
  });

  it('menyapa pengguna di dashboard', async () => {
    renderAt('/dashboard', signedIn);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Halo, Ani/)).toBeInTheDocument();
  });

  it('mengalihkan /login ke dashboard bila sudah masuk', async () => {
    renderAt('/login', signedIn);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument();
  });

  it('menampilkan halaman keuangan di /finance bila sudah masuk', async () => {
    renderAt('/finance', signedIn);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Keuangan' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('Belum ada transaksi')).toBeInTheDocument();
  });

  it('menampilkan indikator memuat saat sesi dipulihkan', () => {
    renderAt('/dashboard', { status: 'loading' });

    expect(screen.getByRole('status')).toHaveTextContent(/memuat sesi/i);
  });

  it('menampilkan halaman 404 untuk alamat yang tidak ada', async () => {
    renderAt('/ngawur');

    expect(
      await screen.findByRole('heading', { name: 'Halaman tidak ditemukan' }),
    ).toBeInTheDocument();
  });
});
