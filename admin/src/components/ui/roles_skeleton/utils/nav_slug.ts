import type { Ctx } from '../types'

export function navSlug(ctx: Ctx, i: number): string {
  return ['40%', '52%', '35%'][i - 1]!
}
