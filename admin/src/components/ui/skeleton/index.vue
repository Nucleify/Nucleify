<template>
  <div
    class="admin-skeleton"
    :class="[`admin-skeleton--${variant}`]"
    :style="style"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { useSkeleton } from './use_skeleton'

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

const { style } = useSkeleton(props)
</script>

<style lang="scss" src="./_index.scss" />
