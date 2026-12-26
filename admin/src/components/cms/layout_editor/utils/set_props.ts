import type { Ctx } from './context'

export function setProps(ctx: Ctx, index: number, value: Record<string, unknown>) {
  const list = [...ctx.sections.value]
  const row = list[index]
  if (!row) return
  list[index] = { ...row, props: value }
  ctx.emitOrdered(list)
}
