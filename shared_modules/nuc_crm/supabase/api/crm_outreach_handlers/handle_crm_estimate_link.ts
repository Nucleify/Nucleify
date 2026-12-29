import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { loadLead } from './load_lead'
import { crmGate, isUuid } from '../crm_context'

import { CRM_ESTIMATES_BUCKET } from '../../../constants/crm'

/** Short-lived signed URL for the stored estimate file. */
export const handleCrmEstimateLink: ApiAuthRoute = whenAuth(
  {
    method: 'GET',
    len: 5,
    path: ['admin', 'crm', 'leads', undefined, 'estimate'],
  },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const leadId = ctx.segments[3]
    if (!isUuid(leadId))
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Invalid lead id.',
      })
    const lead = await loadLead(ctx, leadId)
    if (!lead?.estimate_path)
      return useApiStatus({
        kind: 'error',
        status: 404,
        error: 'No estimate stored yet.',
      })
    const { data, error } = await ctx.supabase.storage
      .from(CRM_ESTIMATES_BUCKET)
      .createSignedUrl(lead.estimate_path, 300)
    if (error || !data)
      return useApiStatus({
        kind: 'error',
        status: 500,
        error: error?.message ?? 'Link failed.',
      })
    return useApiStatus({
      kind: 'body',
      body: { data: { url: data.signedUrl } },
    })
  }
)
