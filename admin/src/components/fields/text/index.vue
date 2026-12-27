<template>
  <FieldShell :label="label" :description="description" :error="error">
    <nui-input-text
      ref="host"
      :type="type"
      fluid
      :size="size || (dense ? 'small' : '')"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :value.prop="displayValue"
      :disabled.prop="disabled"
      :class="{ 'is-dense': dense }"
      @input="onInput"
    />
  </FieldShell>
</template>

<script setup lang="ts">
import { FIELD_TEXT_DEFAULTS } from './constants'
import type { FieldTextEmit } from './types'
import { useFieldText } from './utils'

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    type?: string
    placeholder?: string
    autocomplete?: string
    autoComplete?: string
    modelValue?: string
    /** @deprecated use modelValue */
    value?: string
    disabled?: boolean
    size?: 'small' | 'large' | ''
    /** Match admin control height token inside nui shadow input. */
    dense?: boolean
  }>(),
  FIELD_TEXT_DEFAULTS
)

const emit = defineEmits<FieldTextEmit>()

const { host, displayValue, exposed, onInput } = useFieldText(props, emit)

defineExpose(exposed)
</script>
