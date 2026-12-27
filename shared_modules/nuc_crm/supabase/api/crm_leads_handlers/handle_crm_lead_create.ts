import type { ApiAuthRoute } from 'nuc_api'
import { apiBody, apiError, readJsonBody, whenAuth } from 'nuc_api'

import { crmGate, resolveAuthorName } from '../crm_context'
import { createCrmLead, parseManualLeadBody } from '../crm_lead_store'

export const handleCrmLeadCreate: ApiAuthRoute = whenAuth(
  { method: 'POST', len: 3, path: ['admin', 'crm', 'leads'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.write')
    if (denied) return denied
    const input = parseManualLeadBody(await readJsonBody(ctx))
    if (typeof input === 'string') return apiError(400, input)
    const author = await resolveAuthorName(ctx.supabase, userId)
    const { lead, error } = await createCrmLead(ctx.supabase, input, author)
    if (error) return apiError(500, error)
    return apiBody({ data: lead }, 201)
  }
)
