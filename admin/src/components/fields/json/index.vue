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
import { onInput as onInputUtil } from './utils'
import { nuiValueFromEvent } from '@admin'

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

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

const localError = ref('')

const text = ref('')

const ctx: Record<string, any> = {
  props,
  emit,
  localError,
  text,
  onInput,
}

function onInput(event: Event) {
  return onInputUtil(ctx, event)
}

watch(
  () => props.modelValue,
  (value) => {
    try {
      text.value = value === undefined ? '' : JSON.stringify(value, null, 2)
      localError.value = ''
    } catch {
      text.value = ''
    }
  },
  { immediate: true, deep: true }
)
</script>
