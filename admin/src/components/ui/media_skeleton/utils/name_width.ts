import type { Ctx } from '../types'

export function nameWidth(ctx: Ctx, i: number): string {
  const presets = ['72%', '88%', '64%', '80%', '56%']
  return presets[(i - 1) % presets.length]!
}
