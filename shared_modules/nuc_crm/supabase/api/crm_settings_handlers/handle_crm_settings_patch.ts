import type { ApiAuthRoute } from 'nuc_api'
import { readJsonBody, useApiStatus, whenAuth } from 'nuc_api'

import {
  crmGate,
  loadCrmSettings,
  resolveAuthorName,
  writeCrmSetting,
} from '../crm_context'

import { CRM_SETTINGS_KEYS } from '../../../constants/crm'
import {
  normalizeCrmKpis,
  normalizeCrmPreferences,
  normalizeCrmSla,
} from '../../../utils/settings'

export const handleCrmSettingsPatch: ApiAuthRoute = whenAuth(
  { method: 'PATCH', len: 3, path: ['admin', 'crm', 'settings'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.settings.write')
    if (denied) return denied
    const body = await readJsonBody(ctx)
    const author = await resolveAuthorName(ctx.supabase, userId)
    const writes: [string, unknown][] = []
    if (body.sla !== undefined) {
      writes.push([CRM_SETTINGS_KEYS.sla, normalizeCrmSla(body.sla)])
    }
    if (body.preferences !== undefined) {
      writes.push([
        CRM_SETTINGS_KEYS.preferences,
        normalizeCrmPreferences(body.preferences),
      ])
    }
    if (body.kpis !== undefined) {
      writes.push([CRM_SETTINGS_KEYS.kpis, normalizeCrmKpis(body.kpis)])
    }
    for (const [key, value] of writes) {
      const error = await writeCrmSetting(ctx.supabase, key, value, author)
      if (error)
        return useApiStatus({ kind: 'error', status: 500, error: error })
    }
    return useApiStatus({
      kind: 'body',
      body: { data: await loadCrmSettings(ctx.supabase) },
    })
  }
)
