import type { Ctx } from '../types'

export function navName(ctx: Ctx, i: number): string {
  return ['55%', '70%', '48%'][i - 1]!
}
