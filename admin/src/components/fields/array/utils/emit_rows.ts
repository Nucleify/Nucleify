import type { Ctx } from '../types'

export function emitRows(ctx: Ctx, next: Record<string, unknown>[]) {
  ctx.emit('update:modelValue', next)
}
