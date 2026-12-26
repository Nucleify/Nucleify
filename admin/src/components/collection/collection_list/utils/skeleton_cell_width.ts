import type { Ctx } from './context'

export function skeletonCellWidth(ctx: Ctx, row: number, col: number): string {
  const preset = ctx.SKELETON_CELL[(row - 1) % ctx.SKELETON_CELL.length]!
  return preset[col % preset.length]!
}
