import type { Ctx } from '../types'

export function blocksValue(ctx: Ctx, name: string) {
  const v = ctx.props.modelValue[name]
  return Array.isArray(v) ? v : []
}
