import type { Ctx } from './context'

export function isActive(ctx: Ctx, to: string, exact = false): boolean {
  const path = ctx.route.path.replace(/\/$/, '') || '/'
  if (exact) return path === to
  return path === to || path.startsWith(`${to}/`)
}
