import { mediaPublicUrl } from '../../../../utils/media_url'
import type { MediaRow } from '../index.vue'
import type { Ctx } from './context'

export function thumb(ctx: Ctx, row: MediaRow) {
  return mediaPublicUrl(row, ctx.supabaseUrl.value)
}
