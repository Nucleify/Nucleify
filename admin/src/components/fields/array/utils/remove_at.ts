import type { Ctx } from './context'

export function removeAt(ctx: Ctx, index: number) {
  const next = [...ctx.rows.value]
  next.splice(index, 1)
  ctx.emitRows(next)
}
