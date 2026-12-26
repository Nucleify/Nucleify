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
import { onInput as onInputUtil } from './utils'
import { nuiHostValue, nuiValueFromEvent } from '@admin'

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
  {
    label: '',
    description: '',
    error: '',
    rows: 6,
    placeholder: '',
    modelValue: undefined,
    value: undefined,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const host = ref<{ value?: unknown } | null>(null)

const displayValue = computed(
  () => props.modelValue ?? props.value ?? ''
)

defineExpose({
  get value() {
    return nuiHostValue(host.value) || displayValue.value
  },
  set value(next: string) {
    if (host.value && typeof host.value === 'object') {
      ;(host.value as { value: string }).value = next
    }
    emit('update:modelValue', next)
  },
})

const ctx: Record<string, any> = {
  props,
  emit,
  host,
  displayValue,
  onInput,
}

function onInput(event: Event) {
  return onInputUtil(ctx, event)
}

watch(displayValue, (next) => {
  if (host.value && typeof host.value === 'object' && host.value.value !== next) {
    ;(host.value as { value: string }).value = next
  }
})
</script>
