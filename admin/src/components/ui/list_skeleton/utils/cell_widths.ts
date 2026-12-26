import type { Ctx } from './context'

export function cellWidths(ctx: Ctx, rowIndex: number): string[] {
  const preset = ctx.CELL_PRESETS[(rowIndex - 1) % ctx.CELL_PRESETS.length]!
  return Array.from({ length: ctx.props.columns }, (_, i) => preset[i % preset.length]!)
}
