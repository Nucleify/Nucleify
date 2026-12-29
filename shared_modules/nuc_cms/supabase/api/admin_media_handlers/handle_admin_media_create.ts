import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { readJsonBody, useApiStatus } from 'nuc_api'

import { MEDIA_SELECT } from './constants'

export async function handleAdminMediaCreate(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'media'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'media.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })

  const body = await readJsonBody(ctx)
  const filename = String(body.filename ?? '').trim()
  const mime = String(body.mime ?? 'application/octet-stream').trim()
  const alt = String(body.alt ?? '').trim()
  const folder = String(body.folder ?? '').trim()
  const contentBase64 = String(body.contentBase64 ?? '').trim()
  let storagePath = String(body.storage_path ?? body.storagePath ?? '').trim()
  let size = Number(body.size ?? 0)

  if (!filename)
    return useApiStatus({
      kind: 'error',
      status: 400,
      error: 'filename required',
    })

  if (contentBase64) {
    const raw = contentBase64.includes(',')
      ? contentBase64.split(',').pop() || ''
      : contentBase64
    let bytes: Buffer
    try {
      bytes = Buffer.from(raw, 'base64')
    } catch {
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'invalid contentBase64',
      })
    }
    size = bytes.byteLength
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_')
    storagePath = `${Date.now()}_${safeName}`
    const { error: uploadError } = await ctx.supabase.storage
      .from('cms-media')
      .upload(storagePath, bytes, { contentType: mime, upsert: false })
    if (uploadError) {
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: uploadError.message || 'Upload failed',
      })
    }
  }

  if (!storagePath)
    return useApiStatus({
      kind: 'error',
      status: 400,
      error: 'storage_path or contentBase64 required',
    })

  const { data: publicData } = ctx.supabase.storage
    .from('cms-media')
    .getPublicUrl(storagePath)
  const publicUrl = String(publicData?.publicUrl || '').trim()

  const { data, error } = await ctx.supabase
    .from('cms_media')
    .insert({
      filename,
      mime,
      size: Number.isFinite(size) ? size : 0,
      storage_path: storagePath,
      public_url: publicUrl,
      alt,
      folder: folder || null,
      created_by: userId,
    })
    .select(MEDIA_SELECT)
    .single()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data }, status: 201 })
}
