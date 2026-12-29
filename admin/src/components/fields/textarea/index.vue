<template>
  <FieldShell :label="label" :description="description" :error="error">
    <nui-textarea
      ref="host"
      fluid
      :rows="rows"
      :placeholder="placeholder"
      :value.prop="displayValue"
      @input="onInput"
    />
  </FieldShell>
</template>

<script setup lang="ts">
import { FIELD_TEXTAREA_DEFAULTS } from './constants'
import type { FieldTextareaEmit } from './types'
import { useFieldTextarea } from './utils'

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    rows?: number
    placeholder?: string
    modelValue?: string
    /** @deprecated use modelValue */
    value?: string
  }>(),
  FIELD_TEXTAREA_DEFAULTS
)

const emit = defineEmits<FieldTextareaEmit>()

const { host, displayValue, exposed, onInput } = useFieldTextarea(props, emit)

defineExpose(exposed)
</script>
