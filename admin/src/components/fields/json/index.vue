<template>
  <FieldShell :label="label" :description="description" :error="localError || error">
    <nui-textarea
      fluid
      :rows="rows"
      :value.prop="text"
      @input="onInput"
    />
  </FieldShell>
</template>

<script setup lang="ts">
import type { FieldJsonEmit } from './types'
import { useFieldJson } from './utils'

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue?: unknown
    rows?: number
  }>(),
  {
    label: '',
    description: '',
    error: '',
    modelValue: undefined,
    rows: 8,
  }
)

const emit = defineEmits<FieldJsonEmit>()

const { localError, text, onInput } = useFieldJson(props, emit)
</script>
