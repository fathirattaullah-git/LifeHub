import type { PageMeta } from './pagination';

export type TransactionType = 'income' | 'expense';
export type TransactionTypeFilter = 'all' | TransactionType;

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: string;
  category: string;
  transactionDate: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionListResponse {
  data: Transaction[];
  meta: PageMeta;
}

export interface TransactionResponse {
  data: Transaction;
}

export interface CategorySummary {
  type: TransactionType;
  category: string;
  total: string;
}

export interface FinanceSummary {
  currency: 'IDR';
  totalIncome: string;
  totalExpense: string;
  balance: string;
  transactionCount: number;
  byCategory: CategorySummary[];
}

export interface FinanceSummaryResponse {
  data: FinanceSummary;
}

export interface FinanceFilterParams {
  type: TransactionTypeFilter;
  category?: string;
  from?: string;
  to?: string;
}

export interface TransactionListParams extends FinanceFilterParams {
  page: number;
  limit: number;
}

export interface TransactionInput {
  type: TransactionType;
  amount: string;
  category: string;
  transactionDate: string;
  description: string | null;
}

export type TransactionPatch = Partial<TransactionInput>;
