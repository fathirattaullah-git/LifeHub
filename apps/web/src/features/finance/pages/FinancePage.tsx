import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Input } from '../../../components/ui/Input';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Pagination } from '../../../components/ui/Pagination';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { Select } from '../../../components/ui/Select';
import { Skeleton } from '../../../components/ui/Skeleton';
import { getErrorMessage } from '../../../lib/api/error-message';
import type {
  Transaction,
  TransactionTypeFilter,
} from '../../../types/finance';
import { DeleteTransactionDialog } from '../components/DeleteTransactionDialog';
import { TransactionFormDialog } from '../components/TransactionFormDialog';
import { useFinanceSummary, useTransactions } from '../hooks/useFinance';
import {
  FINANCE_CATEGORIES,
  formatIdrDecimal,
  formatTransactionDate,
  getCategoryLabel,
} from '../lib/currency';
import styles from './FinancePage.module.css';

const PAGE_SIZE = 15;

const TYPE_FILTER_OPTIONS: { value: TransactionTypeFilter; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'income', label: 'Pemasukan' },
  { value: 'expense', label: 'Pengeluaran' },
];

const CATEGORY_FILTER_OPTIONS = [
  { value: '', label: 'Semua kategori' },
  ...FINANCE_CATEGORIES.map((item) => ({
    value: item.value,
    label: item.label,
  })),
];

type DialogState =
  | { type: 'none' }
  | { type: 'create' }
  | { type: 'edit'; transaction: Transaction }
  | { type: 'delete'; transaction: Transaction };

function FinanceListSkeleton() {
  return (
    <div role="status" className={styles.skeletonList}>
      <span className="visually-hidden">Memuat data keuangan...</span>
      {[0, 1, 2].map((index) => (
        <Card key={index}>
          <div className={styles.skeletonCard}>
            <Skeleton width="40%" height={20} />
            <Skeleton height={14} />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function FinancePage() {
  const [type, setType] = useState<TransactionTypeFilter>('all');
  const [category, setCategory] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<DialogState>({ type: 'none' });

  const hasInvalidDateRange = Boolean(from && to && from > to);
  const filterParams = {
    type,
    category: category || undefined,
    from: from || undefined,
    to: to || undefined,
  };

  const transactionsQuery = useTransactions(
    { ...filterParams, page, limit: PAGE_SIZE },
    !hasInvalidDateRange,
  );
  const summaryQuery = useFinanceSummary(filterParams, !hasInvalidDateRange);

  const transactions = transactionsQuery.data?.data ?? [];
  const meta = transactionsQuery.data?.meta;
  const summary = summaryQuery.data?.data;

  const hasActiveFilter =
    type !== 'all' || category !== '' || from !== '' || to !== '';

  function closeDialog() {
    setDialog({ type: 'none' });
  }

  function handleResetFilters() {
    setType('all');
    setCategory('');
    setFrom('');
    setTo('');
    setPage(1);
  }

  function handleDeleted() {
    closeDialog();
    if (transactions.length === 1 && page > 1) {
      setPage(page - 1);
    }
  }

  const isLoading =
    !hasInvalidDateRange &&
    (transactionsQuery.isPending || summaryQuery.isPending);
  const queryError = transactionsQuery.error ?? summaryQuery.error;

  return (
    <>
      <PageHeader
        title="Keuangan"
        description="Catat pemasukan dan pengeluaran pribadi dalam IDR."
        actions={
          <Button onClick={() => setDialog({ type: 'create' })}>
            <Plus size={18} aria-hidden="true" />
            Tambah transaksi
          </Button>
        }
      />

      {summary && !hasInvalidDateRange && (
        <section className={styles.summaryGrid} aria-label="Ringkasan saldo">
          <Card>
            <p className={styles.summaryLabel}>Total pemasukan</p>
            <p className={`${styles.summaryValue} ${styles.incomeValue}`}>
              {formatIdrDecimal(summary.totalIncome)}
            </p>
          </Card>
          <Card>
            <p className={styles.summaryLabel}>Total pengeluaran</p>
            <p className={`${styles.summaryValue} ${styles.expenseValue}`}>
              {formatIdrDecimal(summary.totalExpense)}
            </p>
          </Card>
          <Card>
            <p className={styles.summaryLabel}>Selisih / Saldo</p>
            <p className={styles.summaryValue}>
              {formatIdrDecimal(summary.balance)}
            </p>
            <p className={styles.summaryMeta}>
              {summary.transactionCount} transaksi pada filter aktif
            </p>
          </Card>
        </section>
      )}

      <div className={styles.toolbar}>
        <SegmentedControl
          legend="Tipe transaksi"
          options={TYPE_FILTER_OPTIONS}
          value={type}
          onChange={(next) => {
            setType(next);
            setPage(1);
          }}
        />
        <div className={styles.filterGroup}>
          <div className={styles.selectWrap}>
            <Select
              label="Kategori"
              options={CATEGORY_FILTER_OPTIONS}
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <Input
            label="Dari tanggal"
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
          />
          <Input
            label="Sampai tanggal"
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
          />
          {hasActiveFilter && (
            <Button variant="secondary" onClick={handleResetFilters}>
              Bersihkan filter
            </Button>
          )}
        </div>
      </div>

      {hasInvalidDateRange && (
        <div className={styles.stateBox}>
          <InlineAlert variant="error">
            Tanggal awal tidak boleh setelah tanggal akhir.
          </InlineAlert>
        </div>
      )}

      {isLoading && <FinanceListSkeleton />}

      {!hasInvalidDateRange &&
        (transactionsQuery.isError || summaryQuery.isError) && (
          <div className={styles.stateBox}>
            <InlineAlert variant="error">
              {getErrorMessage(queryError)}
            </InlineAlert>
            <Button
              variant="secondary"
              isLoading={
                transactionsQuery.isFetching || summaryQuery.isFetching
              }
              onClick={() => {
                void transactionsQuery.refetch();
                void summaryQuery.refetch();
              }}
            >
              Coba lagi
            </Button>
          </div>
        )}

      {!hasInvalidDateRange &&
        transactionsQuery.data &&
        transactions.length === 0 && (
          <Card>
            <EmptyState
              title={
                hasActiveFilter
                  ? 'Tidak ada transaksi yang cocok'
                  : 'Belum ada transaksi'
              }
              description={
                hasActiveFilter
                  ? 'Ubah filter periode/kategori atau reset filter untuk melihat semua transaksi.'
                  : 'Mulai catat pemasukan atau pengeluaran pertamamu.'
              }
              action={
                hasActiveFilter ? (
                  <Button variant="secondary" onClick={handleResetFilters}>
                    Reset filter
                  </Button>
                ) : (
                  <Button onClick={() => setDialog({ type: 'create' })}>
                    Tambah transaksi
                  </Button>
                )
              }
            />
          </Card>
        )}

      {!hasInvalidDateRange && transactions.length > 0 && (
        <>
          <div className={styles.tableWrap}>
            <table
              className={styles.table}
              aria-busy={transactionsQuery.isFetching}
            >
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Tipe</th>
                  <th>Kategori</th>
                  <th>Catatan</th>
                  <th className={styles.amountHeader}>Nominal</th>
                  <th className={styles.actionsHeader}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const categoryLabel = getCategoryLabel(tx.category);
                  const isIncome = tx.type === 'income';
                  return (
                    <tr key={tx.id}>
                      <td data-label="Tanggal">
                        <time dateTime={tx.transactionDate}>
                          {formatTransactionDate(tx.transactionDate)}
                        </time>
                      </td>
                      <td data-label="Tipe">
                        <Badge variant={isIncome ? 'success' : 'neutral'}>
                          {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                        </Badge>
                      </td>
                      <td data-label="Kategori">{categoryLabel}</td>
                      <td
                        data-label="Catatan"
                        className={styles.descriptionCell}
                      >
                        {tx.description ?? '-'}
                      </td>
                      <td
                        data-label="Nominal"
                        className={`${styles.amountCell} ${
                          isIncome ? styles.incomeValue : styles.expenseValue
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatIdrDecimal(tx.amount)}
                      </td>
                      <td data-label="Aksi" className={styles.actionsCell}>
                        <div className={styles.rowActions}>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Ubah transaksi ${categoryLabel} ${formatIdrDecimal(tx.amount)}`}
                            onClick={() =>
                              setDialog({ type: 'edit', transaction: tx })
                            }
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Hapus transaksi ${categoryLabel} ${formatIdrDecimal(tx.amount)}`}
                            onClick={() =>
                              setDialog({ type: 'delete', transaction: tx })
                            }
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {meta && (
            <div className={styles.footer}>
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                disabled={transactionsQuery.isFetching}
                onChange={setPage}
              />
              <span className={styles.total}>{meta.total} transaksi</span>
            </div>
          )}
        </>
      )}

      {!hasInvalidDateRange && summary && summary.byCategory.length > 0 && (
        <section
          className={styles.categorySection}
          aria-labelledby="ringkasan-kategori"
        >
          <h2 id="ringkasan-kategori" className={styles.categoryTitle}>
            Ringkasan per kategori
          </h2>
          <ul className={styles.categoryList}>
            {summary.byCategory.map((item) => (
              <li
                key={`${item.type}-${item.category}`}
                className={styles.categoryCard}
              >
                <div>
                  <p className={styles.categoryName}>
                    {getCategoryLabel(item.category)}
                  </p>
                  <Badge
                    variant={item.type === 'income' ? 'success' : 'neutral'}
                  >
                    {item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                  </Badge>
                </div>
                <span className={styles.categoryTotal}>
                  {formatIdrDecimal(item.total)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className={styles.disclaimer}>
        Catatan keuangan ini merupakan pencatatan manual pribadi dalam IDR,
        bukan data atau integrasi rekening bank.
      </p>

      {dialog.type === 'create' && (
        <TransactionFormDialog transaction={null} onClose={closeDialog} />
      )}
      {dialog.type === 'edit' && (
        <TransactionFormDialog
          key={dialog.transaction.id}
          transaction={dialog.transaction}
          onClose={closeDialog}
        />
      )}
      {dialog.type === 'delete' && (
        <DeleteTransactionDialog
          transaction={dialog.transaction}
          onClose={closeDialog}
          onDeleted={handleDeleted}
        />
      )}
    </>
  );
}
