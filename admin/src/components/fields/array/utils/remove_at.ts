import type { Ctx } from '../types'

export function removeAt(ctx: Ctx, index: number) {
  const next = [...ctx.rows.value]
  next.splice(index, 1)
  ctx.emitRows(next)
}
