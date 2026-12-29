import type { Ctx } from '../types'

export function clearSelection(ctx: Ctx) {
  if (!ctx.selectedIds.value.length) return
  ctx.selectedIds.value = []
}
