import type { Ctx } from '../types'

export function clear(ctx: Ctx) {
  ctx.emit('update:modelValue', '')
}
