import type { Ctx } from '../types'

export function stringValue(ctx: Ctx, name: string): string {
  const v = ctx.props.modelValue[name]
  return typeof v === 'string' ? v : v == null ? '' : String(v)
}
