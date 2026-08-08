<script setup lang="ts">
import type { SelectMenuProps } from '@nuxt/ui'

const props = withDefaults(defineProps<Partial<SelectMenuProps>>(), {
  size: 'md',
})
</script>

<template>
  <USelectMenu v-bind="{ ...$attrs, ...props }">
    <slot />
  </USelectMenu>
</template>
