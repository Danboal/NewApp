<script setup lang="ts">
import type { TransactionSource } from '@app/shared'

const sources: { value: TransactionSource, label: string }[] = [
  { value: 'paypay', label: 'PayPay' },
  { value: 'nishi_nippon', label: '西日本シティ銀行' },
  { value: 'fukuoka', label: '福岡銀行' },
]

const selectedSource = ref<TransactionSource>('paypay')
const selectedFile = ref<File | null>(null)
const { previewTransactions, previewErrors, importing, lastResult, previewFile, importFile, resetPreview } = useCsvImport()
const error = ref<string | null>(null)

async function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) {
    return
  }
  selectedFile.value = file
  error.value = null
  resetPreview()
  await previewFile(selectedSource.value, file)
}

async function handleImport() {
  if (!selectedFile.value) {
    return
  }
  error.value = null
  try {
    await importFile(selectedSource.value, selectedFile.value)
    await navigateTo('/transactions')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'インポートに失敗しました'
  }
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(amount)
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="text-xl font-semibold">
      CSV取り込み
    </h2>

    <BaseCard>
      <div class="space-y-4">
        <div>
          <label class="text-sm text-muted block mb-2">データソース</label>
          <BaseSelect
            v-model="selectedSource"
            :items="sources"
            value-key="value"
            label-key="label"
          />
        </div>

        <div>
          <label class="text-sm text-muted block mb-2">CSVファイル</label>
          <input
            type="file"
            accept=".csv"
            class="block w-full text-sm"
            @change="handleFileChange"
          >
        </div>

        <BaseButton
          block
          :loading="importing"
          :disabled="!selectedFile || previewTransactions.length === 0"
          @click="handleImport"
        >
          取り込む（{{ previewTransactions.length }}件）
        </BaseButton>
      </div>
    </BaseCard>

    <p
      v-if="error"
      class="text-error text-sm"
    >
      {{ error }}
    </p>

    <div
      v-if="previewErrors.length > 0"
      class="space-y-1"
    >
      <p
        v-for="(err, i) in previewErrors"
        :key="i"
        class="text-warning text-sm"
      >
        {{ err }}
      </p>
    </div>

    <BaseCard v-if="lastResult">
      <p class="text-sm">
        取込完了: {{ lastResult.imported }}件 / スキップ: {{ lastResult.skipped }}件
      </p>
    </BaseCard>

    <div
      v-if="previewTransactions.length > 0"
      class="space-y-2"
    >
      <h3 class="font-medium">
        プレビュー（先頭5件）
      </h3>
      <BaseCard
        v-for="(tx, i) in previewTransactions.slice(0, 5)"
        :key="i"
      >
        <div class="flex justify-between text-sm">
          <span class="truncate flex-1">{{ tx.merchant || tx.description }}</span>
          <span>{{ formatCurrency(tx.amount) }}</span>
        </div>
      </BaseCard>
    </div>
  </div>
</template>
