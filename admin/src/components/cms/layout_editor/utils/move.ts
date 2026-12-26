import type { Ctx } from './context'

export function move(ctx: Ctx, index: number, delta: number) {
  const target = index + delta
  if (target < 0 || target >= ctx.sections.value.length) return
  const list = [...ctx.sections.value]
  const [row] = list.splice(index, 1)
  if (!row) return
  list.splice(target, 0, row)
  ctx.emitOrdered(list)
}
