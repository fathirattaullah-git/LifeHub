import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../../components/feedback/ToastProvider';
import {
  createTransaction,
  deleteTransaction,
  getFinanceSummary,
  listTransactions,
  updateTransaction,
} from '../../../lib/api/finance';
import type {
  FinanceSummary,
  Transaction,
  TransactionListResponse,
} from '../../../types/finance';
import type { PageMeta } from '../../../types/pagination';
import { FinancePage } from './FinancePage';

vi.mock('../../../lib/api/finance', () => ({
  listTransactions: vi.fn(),
  getFinanceSummary: vi.fn(),
  createTransaction: vi.fn(),
  updateTransaction: vi.fn(),
  deleteTransaction: vi.fn(),
}));

function makeTx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 'tx1',
    type: 'expense',
    amount: '45000.00',
    category: 'makanan',
    transactionDate: '2026-12-08',
    description: 'Makan siang',
    createdAt: '2026-12-08T05:00:00.000Z',
    updatedAt: '2026-12-08T05:00:00.000Z',
    ...overrides,
  };
}

function makeSummary(overrides: Partial<FinanceSummary> = {}): FinanceSummary {
  return {
    currency: 'IDR',
    totalIncome: '5000000.00',
    totalExpense: '45000.00',
    balance: '4955000.00',
    transactionCount: 2,
    byCategory: [
      { type: 'income', category: 'gaji', total: '5000000.00' },
      { type: 'expense', category: 'makanan', total: '45000.00' },
    ],
    ...overrides,
  };
}

function listResponse(
  transactions: Transaction[],
  meta: Partial<PageMeta> = {},
): TransactionListResponse {
  return {
    data: transactions,
    meta: {
      page: 1,
      limit: 15,
      total: transactions.length,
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
        <FinancePage />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('FinancePage', () => {
  beforeEach(() => {
    vi.mocked(listTransactions).mockReset();
    vi.mocked(getFinanceSummary).mockReset();
    vi.mocked(createTransaction).mockReset();
    vi.mocked(updateTransaction).mockReset();
    vi.mocked(deleteTransaction).mockReset();
    vi.mocked(listTransactions).mockResolvedValue(listResponse([makeTx()]));
    vi.mocked(getFinanceSummary).mockResolvedValue({ data: makeSummary() });
  });

  it('menampilkan ringkasan saldo dan daftar transaksi', async () => {
    renderPage();

    const summaryRegion = await screen.findByRole('region', {
      name: 'Ringkasan saldo',
    });
    expect(within(summaryRegion).getByText('Rp 5.000.000')).toBeInTheDocument();
    expect(within(summaryRegion).getByText('Rp 4.955.000')).toBeInTheDocument();
    expect(screen.getByText('Makan siang')).toBeInTheDocument();
    expect(screen.getByText('-Rp 45.000')).toBeInTheDocument();
  });

  it('memfilter berdasarkan tipe dan kategori', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('Makan siang');

    await user.click(screen.getByRole('radio', { name: 'Pengeluaran' }));
    await user.selectOptions(screen.getByLabelText('Kategori'), 'makanan');

    await waitFor(() => {
      expect(listTransactions).toHaveBeenLastCalledWith({
        page: 1,
        limit: 15,
        type: 'expense',
        category: 'makanan',
        from: undefined,
        to: undefined,
      });
    });
  });

  it('memvalidasi nominal positif dan menyimpan transaksi baru', async () => {
    const user = userEvent.setup();
    vi.mocked(createTransaction).mockResolvedValue({
      data: makeTx({
        id: 'tx2',
        type: 'income',
        amount: '150000.50',
        category: 'usaha',
      }),
    });
    renderPage();
    await screen.findByText('Makan siang');

    await user.click(screen.getByRole('button', { name: 'Tambah transaksi' }));
    const dialog = screen.getByRole('dialog');

    const amountInput = within(dialog).getByLabelText('Nominal (IDR)');
    await user.type(amountInput, '0');
    await user.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    expect(
      await within(dialog).findByText(/Nominal harus lebih dari 0/),
    ).toBeInTheDocument();
    expect(createTransaction).not.toHaveBeenCalled();

    await user.selectOptions(within(dialog).getByLabelText('Tipe'), 'income');
    await user.clear(amountInput);
    await user.type(amountInput, '150000,50');
    await user.selectOptions(
      within(dialog).getByLabelText('Kategori'),
      'usaha',
    );
    const dateInput = within(dialog).getByLabelText('Tanggal transaksi');
    await user.clear(dateInput);
    await user.type(dateInput, '2026-12-08');

    await user.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await waitFor(() => {
      expect(createTransaction).toHaveBeenCalledWith({
        type: 'income',
        amount: '150000.50',
        category: 'usaha',
        transactionDate: '2026-12-08',
        description: null,
      });
    });
    expect(
      await screen.findByText('Transaksi ditambahkan'),
    ).toBeInTheDocument();
  });

  it('mengubah dan menghapus transaksi dengan konfirmasi', async () => {
    const user = userEvent.setup();
    vi.mocked(updateTransaction).mockResolvedValue({
      data: makeTx({ amount: '60000.00' }),
    });
    vi.mocked(deleteTransaction).mockResolvedValue(null);
    renderPage();
    await screen.findByText('Makan siang');

    await user.click(
      screen.getByRole('button', { name: 'Ubah transaksi Makanan Rp 45.000' }),
    );
    const editDialog = screen.getByRole('dialog');
    const amountInput = within(editDialog).getByLabelText('Nominal (IDR)');
    await user.clear(amountInput);
    await user.type(amountInput, '60000');
    await user.click(
      within(editDialog).getByRole('button', { name: 'Simpan' }),
    );

    await waitFor(() => {
      expect(updateTransaction).toHaveBeenCalledWith(
        'tx1',
        expect.objectContaining({ amount: '60000' }),
      );
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Hapus transaksi Makanan Rp 45.000',
      }),
    );
    const deleteDialog = screen.getByRole('dialog');
    await user.click(
      within(deleteDialog).getByRole('button', { name: 'Hapus' }),
    );

    await waitFor(() => {
      expect(deleteTransaction).toHaveBeenCalledWith('tx1');
    });
    expect(await screen.findByText('Transaksi dihapus')).toBeInTheDocument();
  });
});
