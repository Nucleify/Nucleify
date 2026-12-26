import type { Ctx } from './context'

export function onSelect(ctx: Ctx, id: string) {
  ctx.emit('update:modelValue', id)
  ctx.pickerOpen.value = false
  void ctx.refreshRows()
}
