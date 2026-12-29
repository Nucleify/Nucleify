import type { Ctx } from '../types'

export function setGroup(ctx: Ctx, name: string, value: Record<string, unknown>) {
  ctx.setField(name, value)
}
