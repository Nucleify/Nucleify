import type { ApiAuthRoute } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError, whenAuth } from 'nuc_api'

import { crmGate, isUuid } from '../crm_context'

import { CRM_DOCUMENTS_BUCKET } from '../../../constants/crm'

export const handleCrmDocumentDelete: ApiAuthRoute = whenAuth(
  { method: 'DELETE', len: 4, path: ['admin', 'crm', 'documents'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.documents.write')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id)) return apiError(400, 'Invalid document id.')
    const { data: doc } = await ctx.supabase
      .from('crm_documents')
      .select('storage_path')
      .eq('id', id)
      .maybeSingle()
    if (!doc) return apiError(404, 'Document not found.')
    const { error } = await ctx.supabase
      .from('crm_documents')
      .delete()
      .eq('id', id)
    if (error) return fromSupabaseError(error)
    if (doc.storage_path) {
      await ctx.supabase.storage
        .from(CRM_DOCUMENTS_BUCKET)
        .remove([String(doc.storage_path)])
    }
    return apiBody({ data: { deleted: true } })
  }
)
