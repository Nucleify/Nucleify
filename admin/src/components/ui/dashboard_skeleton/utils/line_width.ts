import type { Ctx } from './context'

export function lineWidth(ctx: Ctx, i: number): string {
  return ['78%', '64%', '86%', '52%'][i - 1]!
}
