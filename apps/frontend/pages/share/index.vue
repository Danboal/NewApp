<script setup lang="ts">
const { invite, qrDataUrl, partners, loading, error, createInvite, fetchPartners } = useShare()

onMounted(async () => {
  await Promise.all([createInvite(), fetchPartners()])
})

async function refreshInvite() {
  await createInvite()
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="text-xl font-semibold">
      パートナー共有
    </h2>

    <BaseCard>
      <template #header>
        <span>招待QRコード</span>
      </template>

      <div class="flex flex-col items-center space-y-4">
        <div
          v-if="loading && !qrDataUrl"
          class="py-8 text-muted"
        >
          生成中...
        </div>
        <img
          v-else-if="qrDataUrl"
          :src="qrDataUrl"
          alt="招待QRコード"
          class="rounded-lg"
          width="280"
          height="280"
        >
        <p
          v-if="invite"
          class="text-xs text-muted break-all text-center"
        >
          {{ invite.inviteUrl }}
        </p>
        <BaseButton
          variant="soft"
          size="sm"
          :loading="loading"
          @click="refreshInvite"
        >
          QRを再生成
        </BaseButton>
      </div>
    </BaseCard>

    <BaseButton
      to="/share/scan"
      block
      variant="outline"
      icon="i-lucide-scan"
    >
      QRコードをスキャン
    </BaseButton>

    <BaseCard v-if="partners.length > 0">
      <template #header>
        <span>共有中のパートナー</span>
      </template>
      <ul class="space-y-2">
        <li
          v-for="partner in partners"
          :key="partner.id"
          class="flex items-center gap-2 text-sm"
        >
          <BaseIcon name="i-lucide-user" />
          <span>{{ partner.displayName || partner.email || partner.id }}</span>
        </li>
      </ul>
    </BaseCard>

    <p
      v-if="error"
      class="text-error text-sm"
    >
      {{ error }}
    </p>
  </div>
</template>
