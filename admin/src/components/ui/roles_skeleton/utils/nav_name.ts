import type { Ctx } from './context'

export function navName(ctx: Ctx, i: number): string {
  return ['55%', '70%', '48%'][i - 1]!
}
