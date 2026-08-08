<script setup lang="ts">
import { BrowserMultiFormatReader } from '@zxing/browser'

const videoRef = ref<HTMLVideoElement | null>(null)
const scanning = ref(false)
const error = ref<string | null>(null)
const scannedUrl = ref<string | null>(null)
let reader: BrowserMultiFormatReader | null = null

onMounted(async () => {
  if (!videoRef.value) {
    return
  }
  scanning.value = true
  reader = new BrowserMultiFormatReader()
  try {
    const result = await reader.decodeOnceFromVideoDevice(undefined, videoRef.value)
    scannedUrl.value = result.getText()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'スキャンに失敗しました'
  } finally {
    scanning.value = false
    reader?.reset()
  }
})

onUnmounted(() => {
  reader?.reset()
})

function extractToken(url: string): string | null {
  try {
    const parsed = new URL(url)
    return parsed.searchParams.get('token')
  } catch {
    return null
  }
}

function handleConfirm() {
  if (!scannedUrl.value) {
    return
  }
  const token = extractToken(scannedUrl.value)
  if (token) {
    navigateTo(`/share/accept?token=${token}`)
  } else {
    error.value = '無効なQRコードです'
  }
}
</script>

<template>
  <div class="space-y-4">
    <BaseButton
      to="/share"
      variant="ghost"
      size="sm"
      icon="i-lucide-arrow-left"
    >
      戻る
    </BaseButton>

    <h2 class="text-xl font-semibold">
      QRスキャン
    </h2>

    <BaseCard>
      <video
        ref="videoRef"
        class="w-full rounded-lg bg-black aspect-square object-cover"
        autoplay
        muted
        playsinline
      />
      <p
        v-if="scanning"
        class="text-center text-sm text-muted mt-2"
      >
        カメラをQRコードに向けてください
      </p>
    </BaseCard>

    <BaseCard v-if="scannedUrl">
      <p class="text-sm break-all mb-3">
        {{ scannedUrl }}
      </p>
      <BaseButton
        block
        @click="handleConfirm"
      >
        確認画面へ
      </BaseButton>
    </BaseCard>

    <p
      v-if="error"
      class="text-error text-sm"
    >
      {{ error }}
    </p>
  </div>
</template>
