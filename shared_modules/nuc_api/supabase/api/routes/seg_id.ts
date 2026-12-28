import { parsePositiveInt } from './parse_positive_int'
import { seg } from './seg'

import type { ApiContext } from '../../../types/context'

export function segId(ctx: ApiContext, index: number): number | null {
  return parsePositiveInt(seg(ctx, index))
}
