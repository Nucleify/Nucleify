import { apiGet } from '../../../../composables/use_api'
import type { MediaRow } from '../index.vue'
import type { Ctx } from './context'

export async function refreshRows(ctx: Ctx) {
  try {
    ctx.rows.value = (await apiGet<MediaRow[]>('/api/admin/media')) ?? []
  } catch {
    ctx.rows.value = []
  }
}
