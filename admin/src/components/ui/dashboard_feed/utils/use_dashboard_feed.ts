import type { Ctx } from '../types'
import { skelWidth as skelWidthUtil } from './skel_width'

export function useDashboardFeed() {
  const ctx: Ctx = {
    skelWidth,
  }

  function skelWidth(i: number) {
    return skelWidthUtil(ctx, i)
  }

  return { skelWidth }
}
