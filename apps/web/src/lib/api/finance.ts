import type {
  FinanceFilterParams,
  FinanceSummaryResponse,
  TransactionInput,
  TransactionListParams,
  TransactionListResponse,
  TransactionPatch,
  TransactionResponse,
} from '../../types/finance';
import { apiRequest } from './client';

function buildFilterSearch(params: FinanceFilterParams): URLSearchParams {
  const search = new URLSearchParams({ type: params.type });
  if (params.category) search.set('category', params.category);
  if (params.from) search.set('from', params.from);
  if (params.to) search.set('to', params.to);
  return search;
}

export function listTransactions(params: TransactionListParams) {
  const search = buildFilterSearch(params);
  search.set('page', String(params.page));
  search.set('limit', String(params.limit));
  return apiRequest<TransactionListResponse>(
    `/finance/transactions?${search.toString()}`,
  );
}

export function getFinanceSummary(params: FinanceFilterParams) {
  const search = buildFilterSearch(params);
  return apiRequest<FinanceSummaryResponse>(
    `/finance/summary?${search.toString()}`,
  );
}

export function createTransaction(body: TransactionInput) {
  return apiRequest<TransactionResponse>('/finance/transactions', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateTransaction(id: string, body: TransactionPatch) {
  return apiRequest<TransactionResponse>(
    `/finance/transactions/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(body),
    },
  );
}

export function deleteTransaction(id: string) {
  return apiRequest<null>(`/finance/transactions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
