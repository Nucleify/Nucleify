import type { Ctx } from './context'

export function copyProps(ctx: Ctx, index: number) {
  const row = ctx.sections.value[index]
  if (!row) return
  ctx.clipboard.value = structuredClone(row.props || {})
  void navigator.clipboard?.writeText(JSON.stringify(row.props || {}, null, 2))
}
