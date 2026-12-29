import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { loadActiveLeads } from './load_active_leads'
import {
  listCrmOwners,
  loadCrmSettings,
  resolveCrmPermissions,
} from '../crm_context'

import { isLeadActionable, isReplyOverdue } from '../../../utils/crm'

/** Permissions, owner options, settings and rail badge counts in one call. */
export const handleCrmSummary: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'summary'] },
  async (ctx, userId) => {
    const permissions = await resolveCrmPermissions(ctx.supabase, userId)
    if (!permissions.read)
      return useApiStatus({
        kind: 'error',
        status: 403,
        error: 'Missing permission: crm.read',
      })
    const [owners, settings, total, active] = await Promise.all([
      listCrmOwners(ctx.supabase),
      loadCrmSettings(ctx.supabase),
      ctx.supabase
        .from('crm_leads')
        .select('id', { count: 'exact', head: true }),
      loadActiveLeads(ctx),
    ])
    const now = new Date()
    return useApiStatus({
      kind: 'body',
      body: {
        data: {
          permissions,
          owners,
          settings,
          counts: {
            leads: total.count ?? 0,
            overdueReplies: active.leads.filter((lead) =>
              isReplyOverdue(lead, now, settings.sla)
            ).length,
            actionable: active.leads.filter((lead) =>
              isLeadActionable(lead, now, settings.sla)
            ).length,
          },
        },
      },
    })
  }
)
