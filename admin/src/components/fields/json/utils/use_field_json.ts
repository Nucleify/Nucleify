import { ref, watch } from 'vue'
import type { Ctx, FieldJsonEmit } from '../types'
import { onInput as onInputUtil } from './on_input'

export function useFieldJson(
  props: { modelValue?: unknown },
  emit: FieldJsonEmit
) {
  const localError = ref('')
  const text = ref('')

  const ctx: Ctx = {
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

  return { localError, text, onInput }
}
