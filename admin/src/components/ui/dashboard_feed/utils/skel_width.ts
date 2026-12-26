import type { Ctx } from './context'

export function skelWidth(ctx: Ctx, i: number): string {
  return ['78%', '64%', '86%', '52%', '70%'][(i - 1) % 5]!
}
