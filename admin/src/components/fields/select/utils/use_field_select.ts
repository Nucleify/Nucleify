import type { Ctx, FieldSelectEmit } from '../types'
import { onChange as onChangeUtil } from './on_change'

export function useFieldSelect(emit: FieldSelectEmit) {
  const ctx: Ctx = {
    emit,
    onChange,
  }

  function onChange(event: Event) {
    return onChangeUtil(ctx, event)
  }

  return { onChange }
}
