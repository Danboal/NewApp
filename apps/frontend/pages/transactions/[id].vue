<script setup lang="ts">
import { CATEGORY_LABELS, type TransactionCategory, type TransactionSource } from '@app/shared'

const route = useRoute()
const id = route.params.id as string
const { selectedTransaction, loading, error, fetchTransaction, updateCategory } = useTransactions()
const { renderMap } = useGoogleMaps()

const mapContainer = ref<HTMLElement | null>(null)
const categoryOptions = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value: value as TransactionCategory,
  label,
}))

const sourceLabels: Record<TransactionSource, string> = {
  paypay: 'PayPay',
  nishi_nippon: '西日本銀行',
  fukuoka: '福岡銀行',
}

onMounted(async () => {
  const tx = await fetchTransaction(id)
  if (tx.source === 'paypay' && tx.latitude && tx.longitude && mapContainer.value) {
    await renderMap(mapContainer.value, tx.latitude, tx.longitude, tx.merchant ?? undefined)
  }
})

async function handleCategoryChange(category: TransactionCategory) {
  await updateCategory(id, category)
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(amount)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString('ja-JP')
}
</script>

<template>
  <div class="space-y-4">
    <BaseButton
      to="/transactions"
      variant="ghost"
      size="sm"
      icon="i-lucide-arrow-left"
    >
      戻る
    </BaseButton>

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

    <template v-else-if="selectedTransaction">
      <BaseCard>
        <div class="space-y-4">
          <div>
            <p class="text-sm text-muted">
              {{ formatDate(selectedTransaction.transactionDate) }}
            </p>
            <h2 class="text-xl font-semibold mt-1">
              {{ selectedTransaction.merchant || selectedTransaction.description || '（摘要なし）' }}
            </h2>
          </div>

          <p
            class="text-2xl font-bold"
            :class="selectedTransaction.amount >= 0 ? 'text-success' : 'text-error'"
          >
            {{ formatCurrency(selectedTransaction.amount) }}
          </p>

          <div class="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span class="text-muted block">支払元</span>
              <span>{{ sourceLabels[selectedTransaction.source] }}</span>
            </div>
            <div>
              <span class="text-muted block">取引方法</span>
              <span>{{ selectedTransaction.paymentMethod || '-' }}</span>
            </div>
          </div>

          <div>
            <label class="text-sm text-muted block mb-1">カテゴリ</label>
            <BaseSelect
              :model-value="selectedTransaction.category"
              :items="categoryOptions"
              value-key="value"
              label-key="label"
              @update:model-value="handleCategoryChange"
            />
          </div>
        </div>
      </BaseCard>

      <BaseCard
        v-if="selectedTransaction.source === 'paypay' && selectedTransaction.latitude && selectedTransaction.longitude"
      >
        <template #header>
          <div class="flex items-center gap-2">
            <BaseIcon name="i-lucide-map-pin" />
            <span>取引先マップ</span>
          </div>
        </template>
        <div
          ref="mapContainer"
          class="w-full h-64 rounded-lg overflow-hidden"
        />
      </BaseCard>
    </template>
  </div>
</template>
