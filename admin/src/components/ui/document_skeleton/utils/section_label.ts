import type { Ctx } from './context'

export function sectionLabel(ctx: Ctx, i: number): string {
  return ['4.5rem', '3.25rem', '3.75rem', '4rem', '3.5rem', '5rem'][i - 1] || '4rem'
}
