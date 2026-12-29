import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { crmGate, loadCrmSettings } from '../crm_context'

export const handleCrmSettingsGet: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'settings'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    return useApiStatus({
      kind: 'body',
      body: { data: await loadCrmSettings(ctx.supabase) },
    })
  }
)
