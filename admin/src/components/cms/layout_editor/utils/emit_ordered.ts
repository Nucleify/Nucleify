import type { Section } from '../index.vue'
import type { Ctx } from './context'

export function emitOrdered(ctx: Ctx, next: Section[]) {
  ctx.emit(
    'update:modelValue',
    next.map((s, i) => ({ ...s, order: i }))
  )
}
