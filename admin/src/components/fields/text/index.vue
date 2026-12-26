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
import { onInput as onInputUtil, syncDenseHeight as syncDenseHeightUtil } from './utils'
import { nuiHostValue, nuiValueFromEvent } from '@admin'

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
  {
    label: '',
    description: '',
    error: '',
    type: 'text',
    placeholder: '',
    autocomplete: undefined,
    autoComplete: undefined,
    modelValue: undefined,
    value: undefined,
    disabled: false,
    size: '',
    dense: false,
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
  syncDenseHeight,
}

function onInput(event: Event) {
  return onInputUtil(ctx, event)
}

async function syncDenseHeight() {
  return syncDenseHeightUtil(ctx)
}

watch(displayValue, (next) => {
  if (host.value && typeof host.value === 'object' && host.value.value !== next) {
    ;(host.value as { value: string }).value = next
  }
})

onMounted(() => {
  void syncDenseHeight()
})

watch(
  () => props.dense,
  () => {
    void syncDenseHeight()
  }
)
</script>
