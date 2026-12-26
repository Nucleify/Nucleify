import type { Ctx } from './context'

export function checkLabel(ctx: Ctx, i: number): string {
  return ['8rem', '5.5rem', '5rem', '5.5rem', '5.75rem'][i - 1] || '6rem'
}
