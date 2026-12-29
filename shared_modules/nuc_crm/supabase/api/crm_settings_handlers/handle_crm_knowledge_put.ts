import type { ApiAuthRoute } from 'nuc_api'
import { readJsonBody, useApiStatus, whenAuth } from 'nuc_api'

import { crmGate, resolveAuthorName, writeCrmSetting } from '../crm_context'

import { CRM_SETTINGS_KEYS } from '../../../constants/crm'
import { parseKnowledgeBase } from '../../../utils/knowledge_base'

export const handleCrmKnowledgePut: ApiAuthRoute = whenAuth(
  { method: 'PUT', len: 3, path: ['admin', 'crm', 'knowledge'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.settings.write')
    if (denied) return denied
    const body = await readJsonBody(ctx)
    const base = parseKnowledgeBase(body.base ?? body)
    if (JSON.stringify(base).length > 1024 * 1024) {
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Knowledge base must not exceed 1 MB.',
      })
    }
    const author = await resolveAuthorName(ctx.supabase, userId)
    const error = await writeCrmSetting(
      ctx.supabase,
      CRM_SETTINGS_KEYS.knowledge,
      base,
      author
    )
    if (error) return useApiStatus({ kind: 'error', status: 500, error: error })
    return useApiStatus({ kind: 'body', body: { data: base } })
  }
)
