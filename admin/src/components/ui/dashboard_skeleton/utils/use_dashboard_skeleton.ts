import type { Ctx } from '../types'
import { lineWidth as lineWidthUtil } from './line_width'

export function useDashboardSkeleton() {
  const ctx: Ctx = {
    lineWidth,
  }

  function lineWidth(i: number) {
    return lineWidthUtil(ctx, i)
  }

  return { lineWidth }
}
