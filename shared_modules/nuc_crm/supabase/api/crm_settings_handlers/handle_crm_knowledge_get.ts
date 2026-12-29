import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { crmGate, readCrmSetting } from '../crm_context'

import { CRM_SETTINGS_KEYS } from '../../../constants/crm'
import { parseKnowledgeBase } from '../../../utils/knowledge_base'

export const handleCrmKnowledgeGet: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'knowledge'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const raw = await readCrmSetting(ctx.supabase, CRM_SETTINGS_KEYS.knowledge)
    return useApiStatus({
      kind: 'body',
      body: { data: parseKnowledgeBase(raw) },
    })
  }
)
