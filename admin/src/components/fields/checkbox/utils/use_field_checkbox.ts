import type { Ctx, FieldCheckboxEmit } from '../types'
import { onChange as onChangeUtil } from './on_change'

export function useFieldCheckbox(emit: FieldCheckboxEmit) {
  const ctx: Ctx = {
    emit,
    onChange,
  }

  function onChange(event: Event) {
    return onChangeUtil(ctx, event)
  }

  return { onChange }
}
