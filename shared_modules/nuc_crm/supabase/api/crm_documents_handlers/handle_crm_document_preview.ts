import type { ApiAuthRoute } from 'nuc_api'
import { readJsonBody, useApiStatus, whenAuth } from 'nuc_api'

import { crmGate, isUuid } from '../crm_context'

import { CRM_DOCUMENTS_BUCKET } from '../../../constants/crm'
import type { NucCrmDocumentInterface } from '../../../types/crm'
import { renderHtmlTemplate } from '../../../utils/documents'

/** HTML: rendered with `values`; PDF: 5-minute signed URL. */
export const handleCrmDocumentPreview: ApiAuthRoute = whenAuth(
  {
    method: 'POST',
    len: 5,
    path: ['admin', 'crm', 'documents', undefined, 'preview'],
  },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id))
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Invalid document id.',
      })
    const body = await readJsonBody(ctx)
    const { data, error } = await ctx.supabase
      .from('crm_documents')
      .select('*')
      .eq('id', id)
      .maybeSingle()
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    if (!data)
      return useApiStatus({
        kind: 'error',
        status: 404,
        error: 'Document not found.',
      })
    const doc = data as NucCrmDocumentInterface
    if (doc.kind === 'html') {
      const raw = (body.values ?? {}) as Record<string, unknown>
      const values: Record<string, string> = {}
      for (const [key, value] of Object.entries(raw)) {
        values[key] = String(value ?? '').slice(0, 1000)
      }
      return useApiStatus({
        kind: 'body',
        body: {
          data: {
            kind: 'html',
            html: renderHtmlTemplate(doc.html_template ?? '', values),
            fileName: doc.file_name,
          },
        },
      })
    }
    if (!doc.storage_path)
      return useApiStatus({
        kind: 'error',
        status: 404,
        error: 'Stored PDF path is missing.',
      })
    const signed = await ctx.supabase.storage
      .from(CRM_DOCUMENTS_BUCKET)
      .createSignedUrl(doc.storage_path, 300)
    if (signed.error || !signed.data) {
      return useApiStatus({
        kind: 'error',
        status: 500,
        error: signed.error?.message ?? 'Could not create link.',
      })
    }
    return useApiStatus({
      kind: 'body',
      body: {
        data: {
          kind: 'pdf',
          url: signed.data.signedUrl,
          fileName: doc.file_name,
        },
      },
    })
  }
)
