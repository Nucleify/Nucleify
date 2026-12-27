import { computed } from 'vue'
import type { Ctx, FieldArrayEmit } from '../types'
import { addRow as addRowUtil } from './add_row'
import { emitRows as emitRowsUtil } from './emit_rows'
import { removeAt as removeAtUtil } from './remove_at'
import { updateRow as updateRowUtil } from './update_row'

export function useFieldArray(
  props: { modelValue: Record<string, unknown>[] },
  emit: FieldArrayEmit
) {
  const rows = computed(() =>
    Array.isArray(props.modelValue) ? props.modelValue : []
  )

  const ctx: Ctx = {
    props,
    emit,
    rows,
    emitRows,
    addRow,
    removeAt,
    updateRow,
  }

  function emitRows(next: Record<string, unknown>[]) {
    return emitRowsUtil(ctx, next)
  }

  function addRow() {
    return addRowUtil(ctx)
  }

  function removeAt(index: number) {
    return removeAtUtil(ctx, index)
  }

  function updateRow(index: number, value: Record<string, unknown>) {
    return updateRowUtil(ctx, index, value)
  }

  return { rows, addRow, removeAt, updateRow }
}
