import type { Ctx } from './context'

export function addRow(ctx: Ctx) {
  ctx.emitRows([...ctx.rows.value, {}])
}
