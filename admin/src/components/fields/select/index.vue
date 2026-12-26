<template>
  <FieldShell :label="label" :description="description" :error="error">
    <nui-select
      fluid
      :options.prop="options"
      :value.prop="modelValue"
      :placeholder="placeholder"
      @nui-change="onChange"
    />
  </FieldShell>
</template>

<script setup lang="ts">
import { onChange as onChangeUtil } from './utils'
import { nuiValueFromEvent } from '@admin'

export type FieldSelectOption = { label: string; value: string }

withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue: string
    options: FieldSelectOption[]
    placeholder?: string
  }>(),
  {
    label: '',
    description: '',
    error: '',
    placeholder: '',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const ctx: Record<string, any> = {
  emit,
  onChange,
}

function onChange(event: Event) {
  return onChangeUtil(ctx, event)
}
</script>
