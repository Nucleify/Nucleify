import type { Ctx } from './context'

export function setGroup(ctx: Ctx, name: string, value: Record<string, unknown>) {
  ctx.setField(name, value)
}
