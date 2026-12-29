import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { SEEDED_KEY } from './constants'
import { insertMissingDefaults } from './insert_missing_defaults'
import { crmGate, readCrmSetting, writeCrmSetting } from '../crm_context'

/** Seeds the default HTML templates the first time the library is opened. */
export const handleCrmDocumentsList: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'documents'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const seeded = await readCrmSetting<boolean>(ctx.supabase, SEEDED_KEY)
    if (!seeded) {
      const result = await insertMissingDefaults(ctx.supabase)
      if (!result.error) {
        await writeCrmSetting(ctx.supabase, SEEDED_KEY, true, 'system')
      }
    }
    const { data, error } = await ctx.supabase
      .from('crm_documents')
      .select('*')
      .order('created_at', { ascending: true })
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    return useApiStatus({ kind: 'body', body: { data: data ?? [] } })
  }
)
