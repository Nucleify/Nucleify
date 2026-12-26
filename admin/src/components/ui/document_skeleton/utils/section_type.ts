import type { Ctx } from './context'

export function sectionType(ctx: Ctx, i: number): string {
  return ['7rem', '8.5rem', '6.5rem', '9rem', '7.5rem', '8rem'][i - 1] || '7rem'
}
