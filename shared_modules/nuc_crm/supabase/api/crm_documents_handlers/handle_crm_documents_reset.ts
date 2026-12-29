import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { SEEDED_KEY } from './constants'
import { insertMissingDefaults } from './insert_missing_defaults'
import { crmGate, resolveAuthorName, writeCrmSetting } from '../crm_context'

export const handleCrmDocumentsReset: ApiAuthRoute = whenAuth(
  { method: 'POST', len: 4, path: ['admin', 'crm', 'documents', 'reset'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.documents.write')
    if (denied) return denied
    const result = await insertMissingDefaults(ctx.supabase)
    if (result.error)
      return useApiStatus({ kind: 'error', status: 500, error: result.error })
    const author = await resolveAuthorName(ctx.supabase, userId)
    await writeCrmSetting(ctx.supabase, SEEDED_KEY, true, author)
    return useApiStatus({
      kind: 'body',
      body: { data: { restored: result.restored, total: result.total } },
    })
  }
)
