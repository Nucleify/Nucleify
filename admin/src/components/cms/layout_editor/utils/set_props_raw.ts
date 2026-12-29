import type { Ctx } from '../types'

export function setPropsRaw(ctx: Ctx, index: number, value: unknown) {
  const next =
    value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {}
  ctx.setProps(index, next)
}
