import type { MediaRow } from '../types'
import type { Ctx } from '../types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export async function loadLibrary(ctx: Ctx) {
  ctx.loadError.value = ''
  try {
    ctx.rows.value = (resolveApiHandleData<MediaRow[]>(await apiRequest<MediaRow[]>('/api/admin/media'))) ?? []
  } catch (e) {
    ctx.rows.value = []
    ctx.loadError.value =
      e instanceof Error ? e.message : 'Failed to load media'
    flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load media. Try refreshing."), 'error')
  }
}
