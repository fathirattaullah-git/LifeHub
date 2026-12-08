import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createTransaction,
  deleteTransaction,
  getFinanceSummary,
  listTransactions,
  updateTransaction,
} from '../../../lib/api/finance';
import type {
  FinanceFilterParams,
  TransactionInput,
  TransactionListParams,
  TransactionPatch,
} from '../../../types/finance';

const FINANCE_KEY = ['finance'] as const;

export function useTransactions(params: TransactionListParams, enabled = true) {
  return useQuery({
    queryKey: [...FINANCE_KEY, 'transactions', params],
    queryFn: () => listTransactions(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useFinanceSummary(params: FinanceFilterParams, enabled = true) {
  return useQuery({
    queryKey: [...FINANCE_KEY, 'summary', params],
    queryFn: () => getFinanceSummary(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

function useRefreshFinance() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: FINANCE_KEY });
}

export function useCreateTransaction() {
  const refresh = useRefreshFinance();
  return useMutation({
    mutationFn: (body: TransactionInput) => createTransaction(body),
    onSettled: refresh,
  });
}

export function useUpdateTransaction() {
  const refresh = useRefreshFinance();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: TransactionPatch }) =>
      updateTransaction(id, body),
    onSettled: refresh,
  });
}

export function useDeleteTransaction() {
  const refresh = useRefreshFinance();
  return useMutation({
    mutationFn: (id: string) => deleteTransaction(id),
    onSettled: refresh,
  });
}
