import type { Ctx } from './context'

export function emitRows(ctx: Ctx, next: Record<string, unknown>[]) {
  ctx.emit('update:modelValue', next)
}
