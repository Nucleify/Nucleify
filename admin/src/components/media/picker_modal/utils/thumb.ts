import { mediaPublicUrl } from '../../../../utils/media_url'
import type { MediaRow } from '../types'
import type { Ctx } from '../types'

export function thumb(ctx: Ctx, row: MediaRow) {
  return mediaPublicUrl(row, ctx.supabaseUrl.value)
}
