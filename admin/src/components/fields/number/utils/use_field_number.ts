import type { Ctx, FieldNumberEmit } from '../types'
import { onInput as onInputUtil } from './on_input'

export function useFieldNumber(emit: FieldNumberEmit) {
  const ctx: Ctx = {
    emit,
    onInput,
  }

  function onInput(event: Event) {
    return onInputUtil(ctx, event)
  }

  return { onInput }
}
