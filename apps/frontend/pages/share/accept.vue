<script setup lang="ts">
definePageMeta({ layout: 'default' })

const route = useRoute()
const token = computed(() => route.query.token as string | undefined)
const { acceptInvite, loading, error } = useShare()
const success = ref(false)

async function handleAccept() {
  if (!token.value) {
    return
  }
  await acceptInvite(token.value)
  success.value = true
  setTimeout(() => navigateTo('/share'), 2000)
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="text-xl font-semibold">
      共有の確認
    </h2>

    <BaseCard v-if="!token">
      <p class="text-error text-sm">
        招待トークンが見つかりません
      </p>
    </BaseCard>

    <BaseCard v-else-if="success">
      <p class="text-success text-center py-4">
        共有が完了しました
      </p>
    </BaseCard>

    <BaseCard v-else>
      <p class="text-sm mb-4">
        このユーザーと家計簿データを共有しますか？
      </p>
      <BaseButton
        block
        :loading="loading"
        @click="handleAccept"
      >
        共有する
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
