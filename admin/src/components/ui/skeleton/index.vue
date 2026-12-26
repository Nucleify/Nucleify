<template>
  <div
    class="admin-skeleton"
    :class="[`admin-skeleton--${variant}`]"
    :style="style"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Visual shape matching a real control. */
    variant?:
      | 'block'
      | 'text'
      | 'label'
      | 'input'
      | 'button'
      | 'chip'
      | 'icon'
      | 'thumb'
    width?: string
    height?: string
  }>(),
  {
    variant: 'block',
    width: undefined,
    height: undefined,
  }
)

const style = computed(() => {
  const out: Record<string, string> = {}
  // Explicit size must beat variant min-width/min-height (e.g. icon → 36px).
  if (props.width) {
    out.width = props.width
    out.minWidth = props.width
    out.maxWidth = props.width
  }
  if (props.height) {
    out.height = props.height
    out.minHeight = props.height
    out.maxHeight = props.height
  }
  return out
})
</script>

<style lang="scss">
@use './index';
</style>
