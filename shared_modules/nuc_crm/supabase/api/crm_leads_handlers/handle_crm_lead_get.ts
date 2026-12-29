import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { crmGate, isUuid, LEAD_COLUMNS } from '../crm_context'

export const handleCrmLeadGet: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 4, path: ['admin', 'crm', 'leads'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id))
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Invalid lead id.',
      })
    const [lead, activities, messages, drafts] = await Promise.all([
      ctx.supabase
        .from('crm_leads')
        .select(LEAD_COLUMNS)
        .eq('id', id)
        .maybeSingle(),
      ctx.supabase
        .from('crm_lead_activities')
        .select('id,lead_id,type,payload,author,created_at')
        .eq('lead_id', id)
        .order('created_at', { ascending: false })
        .limit(200),
      ctx.supabase
        .from('crm_outbound_messages')
        .select(
          'id,lead_id,kind,to_email,subject,body_snapshot,attachment_path,status,provider_id,created_at,sent_at,error'
        )
        .eq('lead_id', id)
        .order('created_at', { ascending: false }),
      ctx.supabase
        .from('crm_reply_drafts')
        .select('*')
        .eq('lead_id', id)
        .order('created_at', { ascending: false }),
    ])
    if (lead.error)
      return useApiStatus({ kind: 'supabase', supabase: lead.error })
    if (!lead.data)
      return useApiStatus({
        kind: 'error',
        status: 404,
        error: 'Lead not found.',
      })
    return useApiStatus({
      kind: 'body',
      body: {
        data: {
          lead: lead.data,
          activities: activities.data ?? [],
          messages: messages.data ?? [],
          drafts: drafts.data ?? [],
        },
      },
    })
  }
)
