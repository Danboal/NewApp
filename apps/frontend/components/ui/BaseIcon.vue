<script setup lang="ts">
import type { IconProps } from '@nuxt/ui'

const props = withDefaults(defineProps<Partial<IconProps>>(), {
  size: 'md',
})
</script>

<template>
  <UIcon v-bind="{ ...$attrs, ...props }" />
</template>
