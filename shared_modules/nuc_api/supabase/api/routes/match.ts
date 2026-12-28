import type { RouteMatch } from './types'

import type { ApiContext } from '../../../types/context'

export function match(ctx: ApiContext, spec: RouteMatch): boolean {
  if (spec.method !== undefined) {
    const methods = (
      typeof spec.method === 'string' ? [spec.method] : spec.method
    ) as string[]
    if (!methods.includes(ctx.method)) return false
  }
  if (spec.len !== undefined && ctx.segments.length !== spec.len) return false
  if (spec.path) {
    for (let i = 0; i < spec.path.length; i++) {
      const expected = spec.path[i]
      if (expected === undefined) continue
      if (ctx.segments[i] !== expected) return false
    }
  }
  return true
}
