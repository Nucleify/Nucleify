import { isMediaId } from '../../../../utils/media_url'
import type { Ctx } from '../types'

import { apiRequest, resolveApiHandleData } from '@shared_modules'

export async function patchAlt(ctx: Ctx, alt: string) {
  if (!ctx.props.modelValue || !isMediaId(ctx.props.modelValue)) return
  try {
    resolveApiHandleData(await apiRequest(`/api/admin/media/${ctx.props.modelValue}`, 'PATCH', { alt }))
    const row = ctx.rows.value.find(
      (r: { id: string; alt?: string }) => r.id === ctx.props.modelValue
    )
    if (row) row.alt = alt
  } catch {
    // ignore
  }
}
