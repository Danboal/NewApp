<script setup lang="ts">
import type { BadgeProps } from '@nuxt/ui'

const props = withDefaults(defineProps<Partial<BadgeProps>>(), {
  color: 'neutral',
  variant: 'subtle',
  size: 'md',
})
</script>

<template>
  <UBadge v-bind="{ ...$attrs, ...props }">
    <slot />
  </UBadge>
</template>
