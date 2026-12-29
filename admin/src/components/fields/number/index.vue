<template>
  <FieldShell :label="label" :description="description" :error="error">
    <nui-input-text
      type="number"
      fluid
      :value.prop="String(modelValue ?? '')"
      :disabled.prop="disabled"
      @input="onInput"
    />
  </FieldShell>
</template>

<script setup lang="ts">
import type { FieldNumberEmit } from './types'
import { useFieldNumber } from './utils'

withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue?: number | null
    disabled?: boolean
  }>(),
  {
    label: '',
    description: '',
    error: '',
    modelValue: null,
    disabled: false,
  }
)

const emit = defineEmits<FieldNumberEmit>()

const { onInput } = useFieldNumber(emit)
</script>
