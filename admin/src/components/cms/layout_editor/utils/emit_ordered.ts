import type { Section } from '../types'
import type { Ctx } from '../types'

export function emitOrdered(ctx: Ctx, next: Section[]) {
  ctx.emit(
    'update:modelValue',
    next.map((s, i) => ({ ...s, order: i }))
  )
}
