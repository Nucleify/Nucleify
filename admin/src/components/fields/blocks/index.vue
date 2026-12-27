<template>
  <LayoutEditor
    :label="label"
    :description="description"
    :error="error"
    :model-value="modelValue"
    :allowed-types="allowedTypes"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
import { FIELD_BLOCKS_DEFAULTS } from './constants'

withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue?: {
      id: string
      type: string
      order: number
      props: Record<string, unknown>
    }[]
    allowedTypes?: string[]
    /** @deprecated labels come from widget registry */
    typeLabels?: Record<string, string>
  }>(),
  FIELD_BLOCKS_DEFAULTS
)

const emit = defineEmits<{
  'update:modelValue': [
    value: {
      id: string
      type: string
      order: number
      props: Record<string, unknown>
    }[],
  ]
}>()
</script>

<style lang="scss" src="./_index.scss" />
