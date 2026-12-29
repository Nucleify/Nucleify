import type { Ctx } from '../types'

export function addRow(ctx: Ctx) {
  ctx.emitRows([...ctx.rows.value, {}])
}
