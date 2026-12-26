import type { Ctx } from './context'

export function labelFor(ctx: Ctx, type: string): string {
  return ctx.resolveWidget(type)?.label || type
}
