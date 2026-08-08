<script setup lang="ts">
import type { ButtonProps } from '@nuxt/ui'

const props = withDefaults(defineProps<Partial<ButtonProps>>(), {
  color: 'primary',
  size: 'md',
  variant: 'solid',
})
</script>

<template>
  <UButton
    v-bind="{ ...$attrs, ...props }"
    class="touch-target"
  >
    <slot />
  </UButton>
</template>
