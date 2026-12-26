import type { Ctx } from './context'

export function groupValue(ctx: Ctx, name: string): Record<string, unknown> {
  const v = ctx.props.modelValue[name]
  return v && typeof v === 'object' && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {}
}
