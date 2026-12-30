<template>
  <div class="admin-viewport-toggle" role="group" :aria-label="label">
    <span v-if="label" class="admin-viewport-toggle-label">{{ label }}</span>
    <div class="admin-viewport-toggle-btns">
      <button
        v-for="opt in VIEWPORT_OPTIONS"
        :key="opt.value"
        type="button"
        class="admin-viewport-toggle-btn"
        :class="{ 'is-active': modelValue === opt.value }"
        :aria-pressed="modelValue === opt.value"
        :title="opt.title"
        @click="emit('update:modelValue', opt.value)"
      >
        {{ opt.short }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { VIEWPORT_OPTIONS, type Viewport } from '../viewport'

withDefaults(
  defineProps<{
    modelValue: Viewport
    label?: string
  }>(),
  {
    label: 'Viewport',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: Viewport]
}>()
</script>

<style lang="scss" src="./_index.scss" />
