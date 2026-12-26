import type { Section } from '../index.vue'
import type { Ctx } from './context'

export function duplicateAt(ctx: Ctx, index: number) {
  const list = [...ctx.sections.value]
  const row = list[index]
  if (!row) return
  const copy: Section = {
    ...row,
    id: `sec_${Date.now().toString(36)}`,
    props: structuredClone(row.props || {}),
  }
  list.splice(index + 1, 0, copy)
  ctx.emitOrdered(list)
}
