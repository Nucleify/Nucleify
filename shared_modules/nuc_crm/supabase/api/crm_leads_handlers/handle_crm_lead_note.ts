import type { ApiAuthRoute } from 'nuc_api'
import { apiBody, apiError, readJsonBody, whenAuth } from 'nuc_api'

import {
  crmGate,
  isUuid,
  logCrmActivity,
  resolveAuthorName,
} from '../crm_context'

export const handleCrmLeadNote: ApiAuthRoute = whenAuth(
  {
    method: 'POST',
    len: 5,
    path: ['admin', 'crm', 'leads', undefined, 'notes'],
  },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.write')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id)) return apiError(400, 'Invalid lead id.')
    const body = await readJsonBody(ctx)
    const text = String(body.text ?? '')
      .trim()
      .slice(0, 4000)
    if (!text) return apiError(400, 'Note is empty.')
    const isContact = body.kind === 'contact'
    const method = ['call', 'email', 'meeting'].includes(String(body.method))
      ? String(body.method)
      : 'call'
    const author = await resolveAuthorName(ctx.supabase, userId)
    const logError = await logCrmActivity(
      ctx.supabase,
      id,
      isContact ? 'contact_logged' : 'note',
      author,
      isContact ? { text, method } : { text }
    )
    if (logError) return apiError(500, logError)
    return apiBody({ data: { ok: true } }, 201)
  }
)
