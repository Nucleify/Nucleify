import type { ApiAuthRoute } from 'nuc_api'
import {
  apiBody,
  apiError,
  fromSupabaseError,
  readJsonBody,
  whenAuth,
} from 'nuc_api'

import { DRAFT_LIMITS } from './constants'
import { loadLead } from './load_lead'
import { text } from './text'
import {
  crmGate,
  isUuid,
  logCrmActivity,
  readCrmEnv,
  resolveAuthorName,
  sendCrmEmail,
} from '../crm_context'

import { CRM_DRAFT_CATEGORIES } from '../../../constants/crm'
import { leadLocale } from '../../../utils/crm'
import { buildManualDraftTemplate } from '../../../utils/reply_knowledge'

/** One endpoint per draft action: create, save, discard, approve (copy or send). */
export const handleCrmDrafts: ApiAuthRoute = whenAuth(
  {
    method: 'POST',
    len: 5,
    path: ['admin', 'crm', 'leads', undefined, 'drafts'],
  },
  async (ctx, userId) => {
    const leadId = ctx.segments[3]
    if (!isUuid(leadId)) return apiError(400, 'Invalid lead id.')
    const body = await readJsonBody(ctx)
    const action = String(body.action ?? '')
    const denied = await crmGate(
      ctx,
      userId,
      action === 'approve' && body.sendEmail === true ? 'crm.send' : 'crm.write'
    )
    if (denied) return denied
    const author = await resolveAuthorName(ctx.supabase, userId)
    const now = new Date().toISOString()

    if (action === 'create') {
      const lead = await loadLead(ctx, leadId)
      if (!lead) return apiError(404, 'Lead not found.')
      const locale =
        body.locale === 'pl' || body.locale === 'en'
          ? body.locale
          : leadLocale(lead)
      await ctx.supabase
        .from('crm_reply_drafts')
        .update({ status: 'discarded', updated_at: now })
        .eq('lead_id', leadId)
        .eq('status', 'draft')
      const template = buildManualDraftTemplate({
        name: lead.name,
        lane: lead.lane,
        company: lead.company,
        quoteRef: lead.quote_ref,
        locale,
      })
      const { data, error } = await ctx.supabase
        .from('crm_reply_drafts')
        .insert({
          lead_id: leadId,
          category: template.category,
          language: locale,
          subject: template.subject,
          body: template.body,
          status: 'draft',
        })
        .select('*')
        .single()
      if (error) return fromSupabaseError(error)
      await logCrmActivity(ctx.supabase, leadId, 'draft_generated', author, {
        category: template.category,
      })
      return apiBody({ data }, 201)
    }

    const draftId = String(body.draftId ?? '')
    if (!isUuid(draftId)) return apiError(400, 'Invalid draft id.')

    if (action === 'save') {
      const category = CRM_DRAFT_CATEGORIES.includes(
        body.category as (typeof CRM_DRAFT_CATEGORIES)[number]
      )
        ? body.category
        : undefined
      const { error } = await ctx.supabase
        .from('crm_reply_drafts')
        .update({
          ...(category ? { category } : {}),
          subject: text(body.subject, DRAFT_LIMITS.subject),
          body: text(body.body, DRAFT_LIMITS.body),
          updated_at: now,
        })
        .eq('id', draftId)
        .eq('lead_id', leadId)
        .eq('status', 'draft')
      if (error) return fromSupabaseError(error)
      return apiBody({ data: { saved: true } })
    }

    if (action === 'discard') {
      const { data, error } = await ctx.supabase
        .from('crm_reply_drafts')
        .update({ status: 'discarded', updated_at: now })
        .eq('id', draftId)
        .eq('lead_id', leadId)
        .eq('status', 'draft')
        .select('id')
        .maybeSingle()
      if (error) return fromSupabaseError(error)
      if (!data) return apiError(404, 'Draft not found.')
      await logCrmActivity(ctx.supabase, leadId, 'draft_discarded', author)
      return apiBody({ data: { discarded: true } })
    }

    if (action !== 'approve') return apiError(400, 'Unknown draft action.')

    const subject = text(body.subject, DRAFT_LIMITS.subject)
    const message = text(body.body, DRAFT_LIMITS.body)
    if (!subject || !message)
      return apiError(400, 'Subject and body are required.')
    const { data: draft } = await ctx.supabase
      .from('crm_reply_drafts')
      .select('id,status')
      .eq('id', draftId)
      .eq('lead_id', leadId)
      .maybeSingle()
    if (draft?.status !== 'draft') {
      return apiError(409, 'This draft is no longer open.')
    }
    const lead = await loadLead(ctx, leadId)
    if (!lead) return apiError(404, 'Lead not found.')

    const sendEmail = body.sendEmail === true
    const env = readCrmEnv(ctx)
    const configured = Boolean(env.resendKey && env.from)
    let sent = false
    let providerId: string | null = null
    let sendError: string | null = sendEmail
      ? null
      : 'Approved - copied for manual sending'
    if (sendEmail && !configured) {
      sendError = 'Email service not configured - copied for manual sending'
    } else if (sendEmail) {
      const result = await sendCrmEmail(env, {
        to: lead.email,
        subject,
        text: message,
      })
      providerId = result.id
      sendError = result.error
      sent = !result.error
    }

    const failed = sendEmail && configured && !sent
    await ctx.supabase.from('crm_outbound_messages').insert({
      lead_id: leadId,
      kind: 'draft_reply',
      to_email: lead.email,
      subject,
      body_snapshot: message,
      status: sent ? 'sent' : failed ? 'failed' : 'not_sent',
      provider_id: providerId,
      sent_at: sent ? now : null,
      error: sendError,
    })
    await ctx.supabase
      .from('crm_reply_drafts')
      .update({
        subject,
        body: message,
        status: sent ? 'sent' : failed ? 'failed' : 'copied',
        approved_by: author,
        approved_at: now,
        updated_at: now,
      })
      .eq('id', draftId)
    await logCrmActivity(
      ctx.supabase,
      leadId,
      sent ? 'draft_sent' : 'draft_approved',
      author,
      { approved_by: author }
    )
    if (sent && lead.stage === 'new') {
      await ctx.supabase
        .from('crm_leads')
        .update({ stage: 'replied', updated_at: now })
        .eq('id', leadId)
      await logCrmActivity(ctx.supabase, leadId, 'stage_changed', author, {
        from: 'new',
        to: 'replied',
      })
    }
    return apiBody({ data: { sent, error: sent ? null : sendError } })
  }
)
