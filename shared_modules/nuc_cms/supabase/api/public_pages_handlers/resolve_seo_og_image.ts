import type { ApiContext } from 'nuc_api'

import { MEDIA_UUID_RE } from './constants'

export async function resolveSeoOgImage(
  ctx: ApiContext,
  seo: unknown
): Promise<unknown> {
  if (!seo || typeof seo !== 'object' || Array.isArray(seo)) return seo
  const record = { ...(seo as Record<string, unknown>) }
  const raw = String(record.ogImage ?? '').trim()
  if (!raw || !MEDIA_UUID_RE.test(raw)) return record

  const { data } = await ctx.supabase
    .from('cms_media')
    .select('public_url, storage_path')
    .eq('id', raw)
    .is('deleted_at', null)
    .maybeSingle()
  if (!data) return record

  const direct = String(data.public_url || '').trim()
  if (direct) {
    record.ogImage = direct
    return record
  }
  const path = String(data.storage_path || '').trim()
  if (!path) return record
  const { data: publicData } = ctx.supabase.storage
    .from('cms-media')
    .getPublicUrl(path)
  const url = String(publicData?.publicUrl || '').trim()
  if (url) record.ogImage = url
  return record
}
