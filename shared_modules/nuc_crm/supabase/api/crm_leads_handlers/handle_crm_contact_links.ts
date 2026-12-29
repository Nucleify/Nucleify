import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { LEADS_LIMIT } from './constants'
import { crmGate } from '../crm_context'

/** Submission id → lead id for every converted contact message. */
export const handleCrmContactLinks: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'contact'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const { data, error } = await ctx.supabase
      .from('crm_leads')
      .select('id,contact_submission_id')
      .not('contact_submission_id', 'is', null)
      .limit(LEADS_LIMIT)
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    const links: Record<string, string> = {}
    for (const row of data ?? []) {
      links[String(row.contact_submission_id)] = String(row.id)
    }
    return useApiStatus({ kind: 'body', body: { data: links } })
  }
)
