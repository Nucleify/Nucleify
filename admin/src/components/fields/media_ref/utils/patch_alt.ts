import { isMediaId } from '../../../../utils/media_url'
import { apiSend } from '../../../../composables/use_api'
import type { Ctx } from './context'

export async function patchAlt(ctx: Ctx, alt: string) {
  if (!ctx.props.modelValue || !isMediaId(ctx.props.modelValue)) return
  try {
    await apiSend(`/api/admin/media/${ctx.props.modelValue}`, 'PATCH', { alt })
    const row = ctx.rows.value.find(
      (r: { id: string; alt?: string }) => r.id === ctx.props.modelValue
    )
    if (row) row.alt = alt
  } catch {
    // ignore
  }
}
