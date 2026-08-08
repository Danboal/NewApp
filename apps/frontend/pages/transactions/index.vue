<script setup lang="ts">
import { CATEGORY_LABELS, type TransactionSource } from '@app/shared'

const route = useRoute()
const { transactions, loading, error, fetchTransactions } = useTransactions()

const sourceLabels: Record<TransactionSource, string> = {
  paypay: 'PayPay',
  nishi_nippon: '西日本銀行',
  fukuoka: '福岡銀行',
}

onMounted(() => {
  fetchTransactions({
    year: route.query.year ? Number(route.query.year) : undefined,
    month: route.query.month ? Number(route.query.month) : undefined,
  })
})

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(amount)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('ja-JP', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function hasMap(tx: { source: TransactionSource, latitude: number | null }) {
  return tx.source === 'paypay' && tx.latitude !== null
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="text-xl font-semibold">
      明細一覧
    </h2>

    <div
      v-if="loading"
      class="text-center py-8 text-muted"
    >
      読み込み中...
    </div>

    <p
      v-else-if="error"
      class="text-error text-sm"
    >
      {{ error }}
    </p>

    <div
      v-else-if="transactions.length === 0"
      class="text-center py-8 text-muted"
    >
      明細がありません
    </div>

    <div
      v-else
      class="space-y-2"
    >
      <NuxtLink
        v-for="tx in transactions"
        :key="tx.id"
        :to="`/transactions/${tx.id}`"
        class="block"
      >
        <BaseCard class="hover:bg-elevated/50 transition-colors">
          <div class="flex items-start justify-between gap-3">
            <div class="flex-1 min-w-0">
              <p class="text-xs text-muted">
                {{ formatDate(tx.transactionDate) }}
              </p>
              <p class="font-medium truncate">
                {{ tx.merchant || tx.description || '（摘要なし）' }}
              </p>
              <div class="flex flex-wrap gap-1 mt-1">
                <BaseBadge size="xs">
                  {{ CATEGORY_LABELS[tx.category] }}
                </BaseBadge>
                <BaseBadge
                  size="xs"
                  color="neutral"
                >
                  {{ sourceLabels[tx.source] }}
                </BaseBadge>
              </div>
            </div>
            <div class="text-right shrink-0">
              <p
                class="font-semibold"
                :class="tx.amount >= 0 ? 'text-success' : 'text-error'"
              >
                {{ formatCurrency(tx.amount) }}
              </p>
              <BaseIcon
                v-if="hasMap(tx)"
                name="i-lucide-map-pin"
                class="text-primary mt-1"
              />
            </div>
          </div>
        </BaseCard>
      </NuxtLink>
    </div>
  </div>
</template>
