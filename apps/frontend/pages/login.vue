<script setup lang="ts">
definePageMeta({ layout: false })

const auth = useAuth()
const error = ref<string | null>(null)

async function handleGoogleLogin() {
  error.value = null
  try {
    await auth.signInWithGoogle()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'ログインに失敗しました'
  }
}

async function handleAppleLogin() {
  error.value = null
  try {
    await auth.signInWithApple()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'ログインに失敗しました'
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center px-4 bg-default">
    <div class="w-full max-w-sm space-y-6">
      <div class="text-center space-y-2">
        <h1 class="text-2xl font-bold">
          家計簿共有
        </h1>
        <p class="text-muted text-sm">
          パートナーと家計を共有しましょう
        </p>
      </div>

      <BaseCard>
        <div class="space-y-3">
          <BaseButton
            block
            icon="i-lucide-chrome"
            @click="handleGoogleLogin"
          >
            Google でログイン
          </BaseButton>
          <BaseButton
            block
            color="neutral"
            variant="outline"
            icon="i-lucide-apple"
            @click="handleAppleLogin"
          >
            Apple でログイン
          </BaseButton>
        </div>
      </BaseCard>

      <p
        v-if="error"
        class="text-error text-sm text-center"
      >
        {{ error }}
      </p>
    </div>
  </div>
</template>
