import type { Ctx } from './context'

export function emitNormalized(ctx: Ctx, patch: Record<string, unknown>) {
  ctx.emit('update:modelValue', {
    ...ctx.normalized.value,
    ...patch,
  })
}
