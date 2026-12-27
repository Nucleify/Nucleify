<template>
  <FieldSelect
    :label="label"
    :description="description"
    :error="error"
    :model-value="modelValue"
    :options="options"
    :placeholder="placeholder"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
import type { FieldMenuSlugEmit } from './types'
import { useFieldMenuSlug } from './utils'

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue: string
    locale?: string
    placeholder?: string
  }>(),
  {
    label: 'Menu',
    description: '',
    error: '',
    locale: 'en',
    placeholder: 'Select a menu…',
  }
)

const emit = defineEmits<FieldMenuSlugEmit>()

const { options } = useFieldMenuSlug(props, emit)
</script>
