import type { SupabaseClient } from '@supabase/supabase-js'

import { allocateQuoteRef } from './allocate_quote_ref'
import type { CrmLeadInput } from './types'

import { CRM_UNASSIGNED_OWNER } from '../../../constants/crm'
import type { NucCrmLeadInterface } from '../../../types/crm'
import { normalizeLeadEmail } from '../../../utils/crm'

export async function createCrmLead(
  supabase: SupabaseClient,
  input: CrmLeadInput,
  author: string
): Promise<{ lead: NucCrmLeadInterface | null; error: string | null }> {
  const lane = input.lane ?? 'contact'
  const quoteRef =
    lane === 'quote' || input.size ? await allocateQuoteRef(supabase) : null
  const { data, error } = await supabase
    .from('crm_leads')
    .insert({
      lane,
      name: input.name,
      email: input.email,
      email_normalized: normalizeLeadEmail(input.email),
      company: input.company ?? null,
      sender_type: input.senderType ?? null,
      message: input.message ?? '',
      answers: input.answers ?? {},
      utm: input.utm ?? {},
      consent_at: new Date().toISOString(),
      consent_version: input.consentVersion ?? null,
      stage: input.stage ?? 'new',
      size: input.size ?? null,
      quote_ref: quoteRef,
      owner: input.owner || CRM_UNASSIGNED_OWNER,
      next_action_at: input.nextActionAt ?? null,
      contact_submission_id: input.contactSubmissionId ?? null,
    })
    .select('*')
    .single()
  if (error || !data) {
    return { lead: null, error: error?.message ?? 'Could not create lead.' }
  }
  const lead = data as NucCrmLeadInterface
  await supabase.from('crm_lead_activities').insert({
    lead_id: lead.id,
    type: 'submitted',
    author,
    payload: {
      lane,
      manual: input.consentVersion === 'admin-manual',
      contact_submission_id: input.contactSubmissionId ?? null,
    },
  })
  return { lead, error: null }
}
