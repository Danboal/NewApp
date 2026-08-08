<script setup lang="ts">
import type { CardProps } from '@nuxt/ui'

const props = withDefaults(defineProps<Partial<CardProps>>(), {})
</script>

<template>
  <UCard
    v-bind="{ ...$attrs, ...props }"
    :ui="{ body: 'p-4 sm:p-5' }"
  >
    <template
      v-if="$slots.header"
      #header
    >
      <slot name="header" />
    </template>
    <slot />
    <template
      v-if="$slots.footer"
      #footer
    >
      <slot name="footer" />
    </template>
  </UCard>
</template>
