<script setup lang="ts">
const auth = useAuth()
const route = useRoute()

const navItems = [
  { label: 'ホーム', to: '/', icon: 'i-lucide-home' },
  { label: '明細', to: '/transactions', icon: 'i-lucide-list' },
  { label: '取込', to: '/import', icon: 'i-lucide-upload' },
  { label: '共有', to: '/share', icon: 'i-lucide-users' },
]

watch(
  () => auth.isAuthenticated.value,
  (authenticated) => {
    if (!authenticated && route.path !== '/login' && !route.path.startsWith('/auth') && !route.path.startsWith('/share/accept')) {
      navigateTo('/login')
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="min-h-screen flex flex-col pb-20">
    <header class="sticky top-0 z-10 border-b border-default bg-default/95 backdrop-blur px-4 py-3">
      <div class="flex items-center justify-between max-w-lg mx-auto">
        <h1 class="text-lg font-semibold">
          家計簿共有
        </h1>
        <BaseButton
          v-if="auth.isAuthenticated.value"
          variant="ghost"
          size="sm"
          icon="i-lucide-log-out"
          @click="auth.signOut()"
        />
      </div>
    </header>

    <main class="flex-1 px-4 py-4 max-w-lg mx-auto w-full">
      <slot />
    </main>

    <nav
      v-if="auth.isAuthenticated.value"
      class="fixed bottom-0 inset-x-0 border-t border-default bg-default/95 backdrop-blur"
    >
      <div class="flex justify-around max-w-lg mx-auto">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex flex-col items-center py-2 px-3 touch-target text-xs"
          active-class="text-primary font-medium"
        >
          <BaseIcon
            :name="item.icon"
            class="text-lg mb-1"
          />
          {{ item.label }}
        </NuxtLink>
      </div>
    </nav>
  </div>
</template>
