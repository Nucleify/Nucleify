import { adminApiGet } from '../../../../composables/use_api'
import type { MediaRow } from '../index.vue'
import type { Ctx } from './context'

export async function loadLibrary(ctx: Ctx) {
  ctx.loadError.value = ''
  try {
    ctx.rows.value = (await adminApiGet<MediaRow[]>('/api/admin/media')) ?? []
  } catch (e) {
    ctx.rows.value = []
    ctx.loadError.value =
      e instanceof Error ? e.message : 'Failed to load media'
    ctx.toast.error(e, "Couldn't load media. Try refreshing.")
  }
}
