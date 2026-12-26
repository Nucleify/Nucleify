import type { Ctx } from './context'

export function updateDropSlotFromPoint(ctx: Ctx, clientY: number) {
  const root = ctx.listRoot() as HTMLElement | null
  if (!root || ctx.dragIndex.value === null) return
  const rows = [
    ...root.querySelectorAll<HTMLElement>('.admin-layout-editor-row'),
  ]
  if (!rows.length) {
    ctx.dropSlot.value = 0
    return
  }
  for (const row of rows) {
    const rect = row.getBoundingClientRect()
    if (clientY < rect.top + rect.height / 2) {
      const sourceIndex = Number(row.dataset.sourceIndex)
      let slot = sourceIndex
      if (ctx.dragIndex.value < sourceIndex) slot -= 1
      ctx.dropSlot.value = Math.max(0, slot)
      return
    }
  }
  const last = rows[rows.length - 1]
  const lastIndex = Number(last?.dataset.sourceIndex ?? ctx.sections.value.length - 1)
  let slot = lastIndex + 1
  if (ctx.dragIndex.value < slot) slot -= 1
  ctx.dropSlot.value = slot
}
