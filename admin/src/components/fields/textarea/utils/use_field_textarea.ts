import { nuiHostValue } from '@admin'
import { computed, ref, watch } from 'vue'
import type { Ctx, FieldTextareaEmit, FieldTextareaProps } from '../types'
import { onInput as onInputUtil } from './on_input'

export function useFieldTextarea(
  props: FieldTextareaProps,
  emit: FieldTextareaEmit
) {
  const host = ref<{ value?: unknown } | null>(null)

  const displayValue = computed(() => props.modelValue ?? props.value ?? '')

  const exposed = {
    get value() {
      return nuiHostValue(host.value) || displayValue.value
    },
    set value(next: string) {
      if (host.value && typeof host.value === 'object') {
        ;(host.value as { value: string }).value = next
      }
      emit('update:modelValue', next)
    },
  }

  const ctx: Ctx = {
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
    if (
      host.value &&
      typeof host.value === 'object' &&
      host.value.value !== next
    ) {
      ;(host.value as { value: string }).value = next
    }
  })

  return { host, displayValue, exposed, onInput }
}
