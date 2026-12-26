import type { Ctx } from './context'

export function toggleVisibility(ctx: Ctx, index: number) {
  const row = ctx.sections.value[index]
  if (!row) return
  const show = row.props?.showSection !== false
  ctx.setProps(index, { ...row.props, showSection: !show })
}
