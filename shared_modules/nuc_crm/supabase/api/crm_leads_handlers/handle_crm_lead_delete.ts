import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import {
  crmGate,
  isUuid,
  logCrmActivity,
  resolveAuthorName,
} from '../crm_context'

import { CRM_ESTIMATES_BUCKET } from '../../../constants/crm'

/** `?mode=anonymise` keeps the row for pipeline stats; default deletes it. */
export const handleCrmLeadDelete: ApiAuthRoute = whenAuth(
  { method: 'DELETE', len: 4, path: ['admin', 'crm', 'leads'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.write')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id))
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Invalid lead id.',
      })
    const url = new URL(ctx.event.path ?? '/', 'http://local')
    const anonymise = url.searchParams.get('mode') === 'anonymise'

    const { data: files } = await ctx.supabase.storage
      .from(CRM_ESTIMATES_BUCKET)
      .list(id, { limit: 1000 })
    const paths = (files ?? [])
      .filter((file) => file.name)
      .map((file) => `${id}/${file.name}`)
    if (paths.length) {
      await ctx.supabase.storage.from(CRM_ESTIMATES_BUCKET).remove(paths)
    }

    if (!anonymise) {
      const { error } = await ctx.supabase
        .from('crm_leads')
        .delete()
        .eq('id', id)
      if (error) return useApiStatus({ kind: 'supabase', supabase: error })
      return useApiStatus({ kind: 'body', body: { data: { deleted: true } } })
    }

    const email = `anonymised+${id}@deleted.invalid`
    const { error } = await ctx.supabase
      .from('crm_leads')
      .update({
        name: 'Anonymised lead',
        email,
        email_normalized: email,
        company: null,
        sender_type: null,
        message: '',
        answers: {},
        utm: {},
        estimate_path: null,
        estimate_email_sent_at: null,
        next_action_at: null,
        contact_submission_id: null,
        anonymized_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    await ctx.supabase.from('crm_outbound_messages').delete().eq('lead_id', id)
    await ctx.supabase.from('crm_reply_drafts').delete().eq('lead_id', id)
    await ctx.supabase.from('crm_lead_activities').delete().eq('lead_id', id)
    const author = await resolveAuthorName(ctx.supabase, userId)
    await logCrmActivity(ctx.supabase, id, 'lead_anonymised', author)
    return useApiStatus({ kind: 'body', body: { data: { anonymised: true } } })
  }
)
