import type { ApiAuthRoute } from 'nuc_api'
import { readJsonBody, useApiStatus, whenAuth } from 'nuc_api'

import { MAX_HTML_BYTES } from './constants'
import { crmGate, isUuid } from '../crm_context'

import { extractPlaceholders } from '../../../utils/documents'

export const handleCrmDocumentPatch: ApiAuthRoute = whenAuth(
  { method: 'PATCH', len: 4, path: ['admin', 'crm', 'documents'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.documents.write')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id))
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Invalid document id.',
      })
    const body = await readJsonBody(ctx)
    const { data: doc } = await ctx.supabase
      .from('crm_documents')
      .select('kind')
      .eq('id', id)
      .maybeSingle()
    if (!doc)
      return useApiStatus({
        kind: 'error',
        status: 404,
        error: 'Document not found.',
      })
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }
    if (body.title !== undefined) {
      const title = String(body.title ?? '')
        .trim()
        .slice(0, 200)
      if (!title)
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'Document title is required.',
        })
      updates.title = title
    }
    if (body.description !== undefined) {
      updates.description = String(body.description ?? '')
        .trim()
        .slice(0, 1000)
    }
    if (body.htmlTemplate !== undefined) {
      if (doc.kind !== 'html') {
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'Only HTML documents can be edited.',
        })
      }
      const html = String(body.htmlTemplate ?? '').trim()
      if (!html)
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'HTML template content is required.',
        })
      if (new TextEncoder().encode(html).byteLength > MAX_HTML_BYTES) {
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'HTML template must not exceed 512 KB.',
        })
      }
      updates.html_template = html
      updates.placeholders = extractPlaceholders(html)
    }
    const { data, error } = await ctx.supabase
      .from('crm_documents')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single()
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    return useApiStatus({ kind: 'body', body: { data } })
  }
)
