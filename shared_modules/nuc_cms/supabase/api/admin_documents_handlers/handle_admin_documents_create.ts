import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiBody,
  apiError,
  decodeSeg,
  fromSupabaseError,
  readJsonBody,
} from 'nuc_api'
import {
  buildSearchText,
  getCollectionConfig,
  recordCmsActivity,
  validateDocumentData,
} from 'nuc_cms'

import { buildDataPayload } from './build_data_payload'
import { ALLOWED_STATUSES, DOC_SELECT } from './constants'
import { isPlainObject } from './is_plain_object'
import { normalizeSlug } from './normalize_slug'
import { resolveStatusAndPublishAt } from './resolve_status_and_publish_at'
import { toAdminRow } from './to_admin_row'

export async function handleAdminDocumentsCreate(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'collections'
  ) {
    return null
  }

  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  if (!getCollectionConfig(collectionSlug)) {
    return apiError(404, 'Unknown collection')
  }

  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const body = await readJsonBody(ctx)
  const slug = normalizeSlug(body.slug)
  const locale = String(body.locale ?? 'en').trim() || 'en'
  const title = String(body.title ?? '').trim()
  const statusRaw = String(body.status ?? 'draft')
  if (!ALLOWED_STATUSES.has(statusRaw)) {
    return apiError(400, 'invalid status')
  }
  const data = buildDataPayload(body)
  const template =
    String(body.template ?? data.template ?? 'rail').trim() || 'rail'

  if (!slug) return apiError(400, 'slug required')

  if (collectionSlug === 'pages') {
    const layoutCheck = validateDocumentData(data)
    if (!layoutCheck.ok) return apiError(400, layoutCheck.error)
    if (Array.isArray(data.sections) || isPlainObject(data.layout)) {
      data.version = layoutCheck.layout.version
      data.sections = layoutCheck.layout.sections
      if (layoutCheck.layout.seo) data.seo = layoutCheck.layout.seo
    }
  }

  const resolved = resolveStatusAndPublishAt(
    statusRaw,
    body.publishedAt ?? body.published_at
  )
  const now = new Date().toISOString()
  const search_text = buildSearchText([title, slug, data])
  const translationGroup =
    body.translationGroup ?? body.translation_group ?? null
  const { data: row, error } = await ctx.supabase
    .from('cms_documents')
    .insert({
      collection_slug: collectionSlug,
      slug,
      locale,
      title,
      status: resolved.status,
      data,
      template,
      published_at: resolved.published_at,
      deleted_at: resolved.deleted_at,
      search_text,
      translation_group: translationGroup || null,
      updated_at: now,
    })
    .select(DOC_SELECT)
    .single()
  if (error) return fromSupabaseError(error)
  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: 'document.create',
    entityId: row.id,
    meta: { collection: collectionSlug, slug },
  })
  return apiBody({ data: toAdminRow(row) }, 201)
}
