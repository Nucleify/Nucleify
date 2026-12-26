import type { Ctx } from './context'

export function sideLabel(ctx: Ctx, i: number): string {
  return ['2.75rem', '3.25rem', '3.5rem', '6rem', '5rem', '4rem'][i - 1] || '4rem'
}
