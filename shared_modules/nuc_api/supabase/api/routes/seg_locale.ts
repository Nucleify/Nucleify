import { decodeSeg } from './decode_seg'
import { seg } from './seg'

import type { ApiContext } from '../../../types/context'

export function segLocale(ctx: ApiContext, index = 2): string | null {
  const s = seg(ctx, index)
  return s ? decodeSeg(s) : null
}
