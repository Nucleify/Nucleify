import type { Ctx } from './context'

export function clear(ctx: Ctx) {
  ctx.emit('update:modelValue', '')
}
