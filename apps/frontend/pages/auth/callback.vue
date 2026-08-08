<script setup lang="ts">
definePageMeta({ layout: false })

const auth = useAuth()
const route = useRoute()

onMounted(async () => {
  await auth.handleOAuthCallback()
  const redirect = (route.query.redirect as string) || '/'
  await navigateTo(redirect)
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center">
    <p class="text-muted">
      ログイン処理中...
    </p>
  </div>
</template>
