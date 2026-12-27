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
import type { FieldSelectEmit, FieldSelectOption } from './types'
import { useFieldSelect } from './utils'

export type { FieldSelectOption } from './types'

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

const emit = defineEmits<FieldSelectEmit>()

const { onChange } = useFieldSelect(emit)
</script>
