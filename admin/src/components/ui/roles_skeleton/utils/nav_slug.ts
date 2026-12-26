import type { Ctx } from './context'

export function navSlug(ctx: Ctx, i: number): string {
  return ['40%', '52%', '35%'][i - 1]!
}
