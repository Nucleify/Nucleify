import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { crmGate, readCrmEnv } from '../crm_context'

import type { NucCrmIntegrationsInterface } from '../../../types/crm'

export const handleCrmIntegrations: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'integrations'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const env = readCrmEnv(ctx)
    const { error } = await ctx.supabase
      .from('crm_settings')
      .select('key', { head: true, count: 'exact' })
    const data: NucCrmIntegrationsInterface = {
      supabase: !error,
      resend: Boolean(env.resendKey && env.from),
      resendFrom: env.from,
      resendReplyTo: env.replyTo,
      knowledgeApiToken: Boolean(env.knowledgeApiToken),
    }
    return useApiStatus({ kind: 'body', body: { data } })
  }
)
