import type { ApiAuthRoute, ApiContext } from 'nuc_api'
import {
  apiBody,
  apiError,
  fromSupabaseError,
  readJsonBody,
  whenAuth,
} from 'nuc_api'

import {
  crmGate,
  isUuid,
  LEAD_COLUMNS,
  logCrmActivity,
  readCrmEnv,
  resolveAuthorName,
  sendCrmEmail,
  toBase64,
} from './crm_context'
import { allocateQuoteRef } from './crm_lead_store'

import {
  CRM_DRAFT_CATEGORIES,
  CRM_ESTIMATES_BUCKET,
  CRM_QUOTE_RANGES,
  CRM_SIZE_DESCRIPTIONS,
  CRM_SIZES,
} from '../../constants/crm'
import type { CrmLeadSize, NucCrmLeadInterface } from '../../types/crm'
import { leadLocale } from '../../utils/crm'
import {
  defaultLeadTemplateValues,
  renderHtmlTemplate,
} from '../../utils/documents'
import { buildManualDraftTemplate } from '../../utils/reply_knowledge'

const DRAFT_LIMITS = { subject: 300, body: 8000 }

async function loadLead(ctx: ApiContext, id: string) {
  const { data } = await ctx.supabase
    .from('crm_leads')
    .select(LEAD_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  return (data as unknown as NucCrmLeadInterface | null) ?? null
}

function text(value: unknown, max: number): string {
  return String(value ?? '')
    .trim()
    .slice(0, max)
}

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

function fallbackEstimateHtml(): string {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Indicative estimate {{ quote_ref }}</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;color:#111;line-height:1.6}h1{font-size:22px}table{border-collapse:collapse;width:100%}td{border-bottom:1px solid #ddd;padding:8px 4px}td:first-child{color:#555;width:40%}</style></head>
<body><h1>Indicative estimate {{ quote_ref }}</h1><p>Prepared for {{ name }} {{ company }} on {{ date }}.</p>
<table><tr><td>Migration</td><td>{{ source }} to {{ target }}</td></tr><tr><td>Size</td><td>{{ size }}</td></tr><tr><td>Indicative price</td><td>{{ price }}</td></tr><tr><td>Indicative timeline</td><td>{{ time }}</td></tr><tr><td>Scope</td><td>{{ scope }}</td></tr><tr><td>Routes</td><td>{{ routes }}</td></tr></table>
<p>{{ note }}</p><p>All ranges are indicative and confirmed after a short repo outline.</p></body></html>`
}

/**
 * Renders an HTML document template for the lead, stores it under `crm-estimates/{leadId}/`,
 * and optionally emails it as an attachment.
 */
export const handleCrmEstimate: ApiAuthRoute = whenAuth(
  {
    method: 'POST',
    len: 5,
    path: ['admin', 'crm', 'leads', undefined, 'estimate'],
  },
  async (ctx, userId) => {
    const leadId = ctx.segments[3]
    if (!isUuid(leadId)) return apiError(400, 'Invalid lead id.')
    const body = await readJsonBody(ctx)
    const send = body.mode === 'send'
    const denied = await crmGate(ctx, userId, send ? 'crm.send' : 'crm.write')
    if (denied) return denied

    const size = body.size as CrmLeadSize
    const source = text(body.source, 60)
    const target = text(body.target, 60)
    if (!CRM_SIZES.includes(size) || !source || !target) {
      return apiError(
        400,
        'Please choose source framework, target framework, and estimate size.'
      )
    }
    if (source === target) {
      return apiError(400, 'Source and target frameworks must be different.')
    }
    const lead = await loadLead(ctx, leadId)
    if (!lead) return apiError(404, 'Lead not found.')

    let template = fallbackEstimateHtml()
    const documentId = String(body.documentId ?? '')
    if (isUuid(documentId)) {
      const { data: doc } = await ctx.supabase
        .from('crm_documents')
        .select('kind,html_template')
        .eq('id', documentId)
        .maybeSingle()
      if (!doc || doc.kind !== 'html' || !doc.html_template) {
        return apiError(
          400,
          'Choose an HTML document as the estimate template.'
        )
      }
      template = String(doc.html_template)
    }

    const quoteRef = lead.quote_ref || (await allocateQuoteRef(ctx.supabase))
    const range = CRM_QUOTE_RANGES[size]
    const isPl = leadLocale(lead) === 'pl'
    const fields = {
      source,
      target,
      size,
      price: text(body.price, 60) || range.price,
      time: range.time,
      scope: text(body.scope, 120),
      routes: text(body.routes, 120),
      budget: text(body.budget, 120),
      extras: text(body.extras, 240),
      note: text(body.note, 2000),
    }
    const html = renderHtmlTemplate(template, {
      ...defaultLeadTemplateValues({ ...lead, quote_ref: quoteRef, size }),
      ...fields,
      description: CRM_SIZE_DESCRIPTIONS[size],
      duration: range.time,
      currency: 'USD',
      tax: isPl ? 'netto' : 'net of VAT',
      budget_gap_note: '',
      reply_break_class: '',
      encoded_reference: encodeURIComponent(quoteRef),
    })
    const path = `${leadId}/${quoteRef}.html`
    const upload = await ctx.supabase.storage
      .from(CRM_ESTIMATES_BUCKET)
      .upload(path, new Blob([html], { type: 'text/html' }), {
        upsert: true,
        contentType: 'text/html; charset=utf-8',
      })
    if (upload.error) return apiError(500, upload.error.message)

    const now = new Date().toISOString()
    const answers = { ...(lead.answers ?? {}) }
    for (const key of ['source', 'target', 'budget', 'routes'] as const) {
      if (fields[key]) answers[key] = fields[key]
    }
    if (fields.scope) answers.surfaces = fields.scope
    const { error: updateError } = await ctx.supabase
      .from('crm_leads')
      .update({
        quote_ref: quoteRef,
        size,
        answers,
        estimate_path: path,
        updated_at: now,
      })
      .eq('id', leadId)
    if (updateError) return fromSupabaseError(updateError)

    const author = await resolveAuthorName(ctx.supabase, userId)
    const subject = isPl
      ? `Wstępna wycena Nucleify ${quoteRef}`
      : `Your Nucleify indicative estimate ${quoteRef}`
    const summary = `${fields.source} -> ${fields.target}, size ${size}, ${fields.price} (${fields.time}).`
    await logCrmActivity(ctx.supabase, leadId, 'estimate_generated', author, {
      quote_ref: quoteRef,
      size,
      price: fields.price,
    })

    if (!send) {
      await ctx.supabase.from('crm_outbound_messages').insert({
        lead_id: leadId,
        kind: 'estimate_email',
        to_email: lead.email,
        subject,
        body_snapshot: summary,
        attachment_path: path,
        status: 'generated',
      })
      return apiBody({ data: { quoteRef, path, sent: false } })
    }

    const env = readCrmEnv(ctx)
    const result = await sendCrmEmail(env, {
      to: lead.email,
      subject,
      text: `Hi ${lead.name.split(/\s+/)[0] || 'there'},\n\nPlease find your indicative estimate ${quoteRef} attached.\n\n${summary}\n\nAll ranges are indicative and confirmed after a short repo outline.\n\nBest regards,\nThe Nucleify team`,
      attachments: [{ filename: `${quoteRef}.html`, content: toBase64(html) }],
    })
    const sent = !result.error
    await ctx.supabase.from('crm_outbound_messages').insert({
      lead_id: leadId,
      kind: 'estimate_email',
      to_email: lead.email,
      subject,
      body_snapshot: summary,
      attachment_path: path,
      status: sent ? 'sent' : 'failed',
      provider_id: result.id,
      sent_at: sent ? now : null,
      error: result.error,
    })
    if (sent) {
      await ctx.supabase
        .from('crm_leads')
        .update({ estimate_email_sent_at: now })
        .eq('id', leadId)
    }
    await logCrmActivity(
      ctx.supabase,
      leadId,
      sent ? 'email_sent' : 'email_failed',
      author,
      sent ? { quote_ref: quoteRef } : { error: result.error }
    )
    return apiBody({
      data: { quoteRef, path, sent, error: result.error },
    })
  }
)

/** Short-lived signed URL for the stored estimate file. */
export const handleCrmEstimateLink: ApiAuthRoute = whenAuth(
  {
    method: 'GET',
    len: 5,
    path: ['admin', 'crm', 'leads', undefined, 'estimate'],
  },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const leadId = ctx.segments[3]
    if (!isUuid(leadId)) return apiError(400, 'Invalid lead id.')
    const lead = await loadLead(ctx, leadId)
    if (!lead?.estimate_path) return apiError(404, 'No estimate stored yet.')
    const { data, error } = await ctx.supabase.storage
      .from(CRM_ESTIMATES_BUCKET)
      .createSignedUrl(lead.estimate_path, 300)
    if (error || !data) return apiError(500, error?.message ?? 'Link failed.')
    return apiBody({ data: { url: data.signedUrl } })
  }
)
