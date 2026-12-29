import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, useApiStatus } from 'nuc_api'
import { signPreviewToken } from 'nuc_cms/cms/preview_token'

export async function handleAdminPreviewToken(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 5 ||
    ctx.segments[1] !== 'collections' ||
    ctx.segments[4] !== 'preview-token'
  ) {
    return null
  }
  const collectionSlug = decodeSeg(ctx.segments[2] || '')
  const id = decodeSeg(ctx.segments[3] || '')
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .select('id, slug, locale, collection_slug')
    .eq('collection_slug', collectionSlug)
    .eq('id', id)
    .maybeSingle()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  if (!data)
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Document not found',
    })

  const token = await signPreviewToken({
    slug: data.slug,
    locale: data.locale,
    collection: data.collection_slug,
  })
  return useApiStatus({
    kind: 'body',
    body: {
      data: {
        token,
        path: `/${data.locale}/preview/${data.slug}?token=${encodeURIComponent(token)}`,
      },
    },
  })
}
