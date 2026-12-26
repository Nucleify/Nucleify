import type { Ctx } from './context'

export function onToggleOne(ctx: Ctx, id: string, event: Event) {
  const checked = ctx.checkboxChecked(event)
  if (checked) {
    if (!ctx.selectedIds.value.includes(id)) {
      ctx.selectedIds.value = [...ctx.selectedIds.value, id]
    }
    return
  }
  ctx.selectedIds.value = ctx.selectedIds.value.filter((x: string) => x !== id)
}
