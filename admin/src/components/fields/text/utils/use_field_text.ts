import { nuiHostValue } from '@admin'
import { computed, onMounted, ref, watch } from 'vue'
import type { Ctx, FieldTextEmit, FieldTextProps } from '../types'
import { onInput as onInputUtil } from './on_input'
import { syncDenseHeight as syncDenseHeightUtil } from './sync_dense_height'

export function useFieldText(props: FieldTextProps, emit: FieldTextEmit) {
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
    syncDenseHeight,
  }

  function onInput(event: Event) {
    return onInputUtil(ctx, event)
  }

  async function syncDenseHeight() {
    return syncDenseHeightUtil(ctx)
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

  onMounted(() => {
    void syncDenseHeight()
  })

  watch(
    () => props.dense,
    () => {
      void syncDenseHeight()
    }
  )

  return { host, displayValue, exposed, onInput }
}
