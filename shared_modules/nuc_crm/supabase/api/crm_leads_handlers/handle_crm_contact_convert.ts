import type { ApiAuthRoute } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError, whenAuth } from 'nuc_api'

import {
  crmGate,
  isUuid,
  LEAD_COLUMNS,
  resolveAuthorName,
} from '../crm_context'
import { contactSubmissionToLead, createCrmLead } from '../crm_lead_store'

/** Contact inbox → CRM lead; returns the existing lead when already converted. */
export const handleCrmContactConvert: ApiAuthRoute = whenAuth(
  {
    method: 'POST',
    len: 5,
    path: ['admin', 'crm', 'contact', undefined, 'convert'],
  },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.write')
    if (denied) return denied
    const submissionId = ctx.segments[3]
    if (!isUuid(submissionId)) return apiError(400, 'Invalid submission id.')
    const { data: existing } = await ctx.supabase
      .from('crm_leads')
      .select(LEAD_COLUMNS)
      .eq('contact_submission_id', submissionId)
      .limit(1)
      .maybeSingle()
    if (existing) return apiBody({ data: existing })
    const { data: row, error } = await ctx.supabase
      .from('cms_contact_submissions')
      .select('id,name,email,type,message,meta')
      .eq('id', submissionId)
      .maybeSingle()
    if (error) return fromSupabaseError(error)
    if (!row) return apiError(404, 'Submission not found.')
    const author = await resolveAuthorName(ctx.supabase, userId)
    const created = await createCrmLead(
      ctx.supabase,
      contactSubmissionToLead(
        row as Parameters<typeof contactSubmissionToLead>[0]
      ),
      author
    )
    if (created.error) return apiError(500, created.error)
    await ctx.supabase
      .from('cms_contact_submissions')
      .update({ status: 'read' })
      .eq('id', submissionId)
      .eq('status', 'new')
    return apiBody({ data: created.lead }, 201)
  }
)
