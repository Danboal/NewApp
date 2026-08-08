import type {
  ImportResult,
  MonthlySummary,
  Transaction,
  TransactionCategory,
  TransactionQueryDto,
} from '@app/shared'

export const useTransactionsStore = defineStore('transactions', () => {
  const transactions = ref<Transaction[]>([])
  const summaries = ref<MonthlySummary[]>([])
  const selectedTransaction = ref<Transaction | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  return {
    transactions,
    summaries,
    selectedTransaction,
    loading,
    error,
  }
})

export function useTransactions() {
  const store = useTransactionsStore()
  const { apiFetch } = useApi()

  async function fetchTransactions(query: Partial<TransactionQueryDto> = {}) {
    store.loading = true
    store.error = null
    try {
      const data = await apiFetch<Transaction[]>('/transactions', { query })
      store.transactions = data
      return data
    } catch (e) {
      store.error = e instanceof Error ? e.message : '取得に失敗しました'
      throw e
    } finally {
      store.loading = false
    }
  }

  async function fetchTransaction(id: string) {
    store.loading = true
    store.error = null
    try {
      const data = await apiFetch<Transaction>(`/transactions/${id}`)
      store.selectedTransaction = data
      return data
    } catch (e) {
      store.error = e instanceof Error ? e.message : '取得に失敗しました'
      throw e
    } finally {
      store.loading = false
    }
  }

  async function fetchSummaries() {
    store.loading = true
    store.error = null
    try {
      const data = await apiFetch<MonthlySummary[]>('/transactions/summaries')
      store.summaries = data
      return data
    } catch (e) {
      store.error = e instanceof Error ? e.message : 'サマリー取得に失敗しました'
      throw e
    } finally {
      store.loading = false
    }
  }

  async function updateCategory(id: string, category: TransactionCategory) {
    const data = await apiFetch<Transaction>(`/transactions/${id}/category`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category }),
    })
    const index = store.transactions.findIndex((t) => t.id === id)
    if (index >= 0) {
      store.transactions[index] = data
    }
    if (store.selectedTransaction?.id === id) {
      store.selectedTransaction = data
    }
    return data
  }

  return {
    ...storeToRefs(store),
    fetchTransactions,
    fetchTransaction,
    fetchSummaries,
    updateCategory,
  }
}
