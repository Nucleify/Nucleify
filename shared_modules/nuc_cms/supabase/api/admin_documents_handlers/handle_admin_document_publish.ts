import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, decodeSeg, fromSupabaseError } from 'nuc_api'
import {
  buildSearchText,
  getCollectionConfig,
  recordCmsActivity,
} from 'nuc_cms'

import { DOC_SELECT } from './constants'
import { isPlainObject } from './is_plain_object'
import { toAdminRow } from './to_admin_row'

export async function handleAdminDocumentPublish(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 5 ||
    ctx.segments[1] !== 'collections'
  ) {
    return null
  }

  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  const action = decodeSeg(ctx.segments[4] || '')
  if (action !== 'publish' && action !== 'unpublish') return null
  if (!getCollectionConfig(collectionSlug)) {
    return apiError(404, 'Unknown collection')
  }

  const publishGate = await requirePermission(
    ctx.supabase,
    userId,
    'cms.publish'
  )
  if (!publishGate.ok) {
    const writeGate = await requirePermission(ctx.supabase, userId, 'cms.write')
    if (!writeGate.ok) return apiError(publishGate.status, publishGate.error)
  }

  const { data: existing } = await ctx.supabase
    .from('cms_documents')
    .select(DOC_SELECT)
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (!existing) return apiError(404, 'Document not found')

  const now = new Date().toISOString()
  if (action === 'publish') {
    await ctx.supabase.from('cms_document_revisions').insert({
      document_id: id,
      data: existing.data ?? {},
      title: existing.title,
      slug: existing.slug,
      status: existing.status,
      note: 'Auto revision before publish',
      created_by: userId,
    })
  }

  const working = isPlainObject(existing.draft_data)
    ? existing.draft_data
    : existing.data
  const promoted = {
    data: working ?? {},
    draft_data: null,
    search_text: buildSearchText([existing.title, existing.slug, working]),
  }
  const patch =
    action === 'publish'
      ? {
          ...promoted,
          status: 'published',
          published_at: now,
          updated_at: now,
          deleted_at: null,
        }
      : { ...promoted, status: 'draft', updated_at: now }

  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .update(patch)
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .select(DOC_SELECT)
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Document not found')
  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: action === 'publish' ? 'document.publish' : 'document.unpublish',
    entityId: id,
    meta: { collection: collectionSlug },
  })
  return apiBody({ data: toAdminRow(data) })
}
