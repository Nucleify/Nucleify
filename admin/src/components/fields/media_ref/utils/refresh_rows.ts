import { apiGet } from '../../../../composables/use_api'
import type { MediaRow } from '../types'
import type { Ctx } from '../types'

export async function refreshRows(ctx: Ctx) {
  try {
    ctx.rows.value = (await apiGet<MediaRow[]>('/api/admin/media')) ?? []
  } catch {
    ctx.rows.value = []
  }
}
