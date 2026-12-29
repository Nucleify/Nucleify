import type { MediaRow } from '../types'
import type { Ctx } from '../types'

import { apiRequest, resolveApiHandleData } from '@shared_modules'

export async function refreshRows(ctx: Ctx) {
  try {
    ctx.rows.value = (resolveApiHandleData<MediaRow[]>(await apiRequest<MediaRow[]>('/api/admin/media'))) ?? []
  } catch {
    ctx.rows.value = []
  }
}
