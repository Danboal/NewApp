<script setup lang="ts">
import type { ModalProps } from '@nuxt/ui'

const props = withDefaults(defineProps<Partial<ModalProps>>(), {})
</script>

<template>
  <UModal v-bind="{ ...$attrs, ...props }">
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
  </UModal>
</template>
