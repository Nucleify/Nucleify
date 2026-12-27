import type { Ctx } from '../types'

export function labelFor(ctx: Ctx, type: string): string {
  return ctx.resolveWidget(type)?.label || type
}
