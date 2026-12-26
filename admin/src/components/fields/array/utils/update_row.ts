import type { Ctx } from './context'

export function updateRow(ctx: Ctx, index: number, value: Record<string, unknown>) {
  const next = [...ctx.rows.value]
  next[index] = value
  ctx.emitRows(next)
}
