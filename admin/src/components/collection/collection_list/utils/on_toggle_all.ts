import type { Ctx } from './context'

export function onToggleAll(ctx: Ctx, event: Event) {
  const checked = ctx.checkboxChecked(event)
  const pageIds = ctx.pageRows.value.map((r: Record<string, unknown>) =>
    ctx.rowKey(r)
  )
  if (!checked) {
    const drop = new Set(pageIds)
    ctx.selectedIds.value = ctx.selectedIds.value.filter(
      (id: string) => !drop.has(id)
    )
    return
  }
  const merged = new Set(ctx.selectedIds.value)
  for (const id of pageIds) merged.add(id)
  ctx.selectedIds.value = [...merged]
}
