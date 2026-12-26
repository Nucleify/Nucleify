import type { Ctx } from './context'

export function mainLabel(ctx: Ctx, i: number): string {
  return ['3.5rem', '4rem', '5.5rem', '3rem'][i - 1] || '4rem'
}
