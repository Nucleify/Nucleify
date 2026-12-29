import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, readJsonBody, useApiStatus } from 'nuc_api'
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

export async function handleAdminDocumentPatch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    !['PATCH', 'PUT'].includes(ctx.method) ||
    ctx.segments.length !== 4 ||
    ctx.segments[1] !== 'collections'
  ) {
    return null
  }

  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  if (!getCollectionConfig(collectionSlug)) {
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Unknown collection',
    })
  }
  if (!id || id === 'publish' || id === 'unpublish') return null

  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const body = await readJsonBody(ctx)
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }

  const { data: current, error: currentError } = await ctx.supabase
    .from('cms_documents')
    .select('status, updated_at')
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (currentError)
    return useApiStatus({ kind: 'supabase', supabase: currentError })
  if (!current)
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Document not found',
    })

  if (body.title !== undefined) patch.title = String(body.title ?? '').trim()
  if (body.slug !== undefined) {
    const slug = normalizeSlug(body.slug)
    if (!slug)
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'slug required',
      })
    patch.slug = slug
  }
  if (body.locale !== undefined) {
    patch.locale = String(body.locale ?? 'en').trim() || 'en'
  }
  if (body.template !== undefined) {
    patch.template = String(body.template ?? 'rail').trim() || 'rail'
  }
  if (
    body.translation_group !== undefined ||
    body.translationGroup !== undefined
  ) {
    patch.translation_group =
      body.translation_group ?? body.translationGroup ?? null
  }
  if (body.status !== undefined) {
    const status = String(body.status)
    if (!ALLOWED_STATUSES.has(status)) {
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'invalid status',
      })
    }
    const resolved = resolveStatusAndPublishAt(
      status,
      body.publishedAt ?? body.published_at
    )
    patch.status = resolved.status
    patch.published_at = resolved.published_at
    patch.deleted_at = resolved.deleted_at
  } else if (
    body.publishedAt !== undefined ||
    body.published_at !== undefined
  ) {
    const at = body.publishedAt ?? body.published_at
    patch.published_at =
      typeof at === 'string' && at.trim() ? new Date(at).toISOString() : null
  }
  if (
    body.data !== undefined ||
    body.sections !== undefined ||
    body.body !== undefined ||
    body.layout !== undefined ||
    body.seo !== undefined ||
    body.excerpt !== undefined ||
    body.featuredImage !== undefined ||
    body.enableIris !== undefined ||
    body.showMenu !== undefined ||
    body.menuSlug !== undefined ||
    body.showRail !== undefined ||
    body.showShear !== undefined ||
    body.showFooter !== undefined ||
    body.footerMenuSlug !== undefined ||
    body.footerTemplate !== undefined
  ) {
    const data = buildDataPayload(body)
    if (body.excerpt !== undefined) data.excerpt = body.excerpt
    if (body.featuredImage !== undefined)
      data.featuredImage = body.featuredImage
    if (body.body !== undefined) data.body = body.body
    if (body.enableIris !== undefined) data.enableIris = body.enableIris
    if (body.showMenu !== undefined) data.showMenu = body.showMenu
    if (body.menuSlug !== undefined) {
      data.menuSlug = String(body.menuSlug ?? '').trim() || 'primary'
    }
    if (body.showRail !== undefined) data.showRail = body.showRail
    if (body.showShear !== undefined) data.showShear = body.showShear
    if (body.showFooter !== undefined) data.showFooter = body.showFooter
    if (body.footerMenuSlug !== undefined) {
      data.footerMenuSlug = String(body.footerMenuSlug ?? '').trim()
    }
    if (body.footerTemplate !== undefined) {
      data.footerTemplate = String(body.footerTemplate ?? '').trim() || 'home'
    }
    if (collectionSlug === 'pages') {
      const layoutCheck = validateDocumentData(data)
      if (!layoutCheck.ok)
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: layoutCheck.error,
        })
      if (Array.isArray(data.sections) || isPlainObject(data.layout)) {
        data.version = layoutCheck.layout.version
        data.sections = layoutCheck.layout.sections
        if (layoutCheck.layout.seo) data.seo = layoutCheck.layout.seo
      }
    }
    // Live pages keep serving `data` until an explicit publish.
    const staysLive =
      current.status === 'published' &&
      (patch.status === undefined || patch.status === 'published')
    if (staysLive) {
      patch.draft_data = data
    } else {
      patch.data = data
      patch.draft_data = null
      patch.search_text = buildSearchText([patch.title, patch.slug, data])
    }
  }

  // Optimistic concurrency: reject stale saves when updated_at mismatches.
  if (
    typeof body.expectedUpdatedAt === 'string' &&
    body.expectedUpdatedAt &&
    current.updated_at &&
    current.updated_at !== body.expectedUpdatedAt
  ) {
    return useApiStatus({
      kind: 'error',
      status: 409,
      error: 'Document was modified by someone else',
    })
  }

  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .update(patch)
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .select(DOC_SELECT)
    .maybeSingle()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  if (!data)
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Document not found',
    })
  await recordCmsActivity(ctx.supabase, {
    actorId: userId,
    action: 'document.update',
    entityId: id,
    meta: { collection: collectionSlug },
  })
  return useApiStatus({ kind: 'body', body: { data: toAdminRow(data) } })
}
