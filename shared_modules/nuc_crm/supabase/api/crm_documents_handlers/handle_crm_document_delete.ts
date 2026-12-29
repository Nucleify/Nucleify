import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { crmGate, isUuid } from '../crm_context'

import { CRM_DOCUMENTS_BUCKET } from '../../../constants/crm'

export const handleCrmDocumentDelete: ApiAuthRoute = whenAuth(
  { method: 'DELETE', len: 4, path: ['admin', 'crm', 'documents'] },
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
    const { data: doc } = await ctx.supabase
      .from('crm_documents')
      .select('storage_path')
      .eq('id', id)
      .maybeSingle()
    if (!doc)
      return useApiStatus({
        kind: 'error',
        status: 404,
        error: 'Document not found.',
      })
    const { error } = await ctx.supabase
      .from('crm_documents')
      .delete()
      .eq('id', id)
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    if (doc.storage_path) {
      await ctx.supabase.storage
        .from(CRM_DOCUMENTS_BUCKET)
        .remove([String(doc.storage_path)])
    }
    return useApiStatus({ kind: 'body', body: { data: { deleted: true } } })
  }
)
