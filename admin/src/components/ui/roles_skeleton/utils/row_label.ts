import type { Ctx } from '../types'

export function rowLabel(ctx: Ctx, i: number): string {
  return ['42%', '58%', '36%', '50%', '44%'][i - 1]!
}
