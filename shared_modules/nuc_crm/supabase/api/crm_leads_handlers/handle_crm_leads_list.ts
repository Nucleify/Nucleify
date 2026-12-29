import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { LEADS_LIMIT } from './constants'
import { crmGate, LEAD_COLUMNS } from '../crm_context'

export const handleCrmLeadsList: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'leads'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const { data, error } = await ctx.supabase
      .from('crm_leads')
      .select(LEAD_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(LEADS_LIMIT)
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    return useApiStatus({ kind: 'body', body: { data: data ?? [] } })
  }
)
