import type { Ctx } from '../types'

export function emitNormalized(ctx: Ctx, patch: Record<string, unknown>) {
  ctx.emit('update:modelValue', {
    ...ctx.normalized.value,
    ...patch,
  })
}
