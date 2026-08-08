<script setup lang="ts">
import { CATEGORY_LABELS } from '@app/shared'

const { summaries, loading, error, fetchSummaries } = useTransactions()
const expandedMonths = ref<Set<string>>(new Set())

onMounted(() => {
  fetchSummaries()
})

function monthKey(year: number, month: number) {
  return `${year}-${month}`
}

function toggleMonth(year: number, month: number) {
  const key = monthKey(year, month)
  if (expandedMonths.value.has(key)) {
    expandedMonths.value.delete(key)
  } else {
    expandedMonths.value.add(key)
  }
}

function isExpanded(year: number, month: number) {
  return expandedMonths.value.has(monthKey(year, month))
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(amount)
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="text-xl font-semibold">
      月別収支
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
      v-else-if="summaries.length === 0"
      class="text-center py-8 text-muted"
    >
      <p>まだ明細がありません</p>
      <BaseButton
        to="/import"
        class="mt-4"
      >
        CSVを取り込む
      </BaseButton>
    </div>

    <div
      v-else
      class="space-y-3"
    >
      <BaseCard
        v-for="summary in summaries"
        :key="`${summary.year}-${summary.month}`"
      >
        <button
          class="w-full text-left touch-target"
          @click="toggleMonth(summary.year, summary.month)"
        >
          <div class="flex items-center justify-between">
            <span class="font-medium">{{ summary.year }}年{{ summary.month }}月</span>
            <BaseIcon
              :name="isExpanded(summary.year, summary.month) ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
            />
          </div>
          <div class="mt-2 grid grid-cols-3 gap-2 text-sm">
            <div>
              <span class="text-muted block">収入</span>
              <span class="text-success">{{ formatCurrency(summary.totalIncome) }}</span>
            </div>
            <div>
              <span class="text-muted block">支出</span>
              <span class="text-error">{{ formatCurrency(summary.totalExpense) }}</span>
            </div>
            <div>
              <span class="text-muted block">収支</span>
              <span>{{ formatCurrency(summary.balance) }}</span>
            </div>
          </div>
        </button>

        <div
          v-if="isExpanded(summary.year, summary.month)"
          class="mt-4 pt-4 border-t border-default space-y-2"
        >
          <div
            v-for="(amount, category) in summary.byCategory"
            :key="category"
            class="flex justify-between text-sm"
          >
            <span>{{ CATEGORY_LABELS[category] }}</span>
            <span>{{ formatCurrency(amount) }}</span>
          </div>
          <BaseButton
            :to="`/transactions?year=${summary.year}&month=${summary.month}`"
            variant="soft"
            size="sm"
            block
            class="mt-2"
          >
            明細を見る
          </BaseButton>
        </div>
      </BaseCard>
    </div>
  </div>
</template>
