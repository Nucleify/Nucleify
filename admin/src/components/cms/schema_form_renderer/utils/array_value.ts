import type { Ctx } from './context'

export function arrayValue(ctx: Ctx, name: string): Record<string, unknown>[] {
  const v = ctx.props.modelValue[name]
  if (!Array.isArray(v)) return []
  return v.map((row: unknown) =>
    row && typeof row === 'object' && !Array.isArray(row)
      ? (row as Record<string, unknown>)
      : {}
  )
}
