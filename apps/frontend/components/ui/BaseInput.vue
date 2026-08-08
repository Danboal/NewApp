<script setup lang="ts">
import type { InputProps } from '@nuxt/ui'

const props = withDefaults(defineProps<Partial<InputProps>>(), {
  size: 'md',
})
</script>

<template>
  <UInput
    v-bind="{ ...$attrs, ...props }"
  />
</template>
