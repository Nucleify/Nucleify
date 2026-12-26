import type { Ctx } from './context'

export function clearSelection(ctx: Ctx) {
  if (!ctx.selectedIds.value.length) return
  ctx.selectedIds.value = []
}
