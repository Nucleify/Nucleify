import type { Ctx } from './context'

export function numberValue(ctx: Ctx, name: string): number | null {
  const v = ctx.props.modelValue[name]
  return typeof v === 'number' ? v : null
}
