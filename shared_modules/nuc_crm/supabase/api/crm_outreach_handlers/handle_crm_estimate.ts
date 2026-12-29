import type { ApiAuthRoute } from 'nuc_api'
import { readJsonBody, useApiStatus, whenAuth } from 'nuc_api'

import { fallbackEstimateHtml } from './fallback_estimate_html'
import { loadLead } from './load_lead'
import { text } from './text'
import {
  crmGate,
  isUuid,
  logCrmActivity,
  readCrmEnv,
  resolveAuthorName,
  sendCrmEmail,
  toBase64,
} from '../crm_context'
import { allocateQuoteRef } from '../crm_lead_store'

import {
  CRM_ESTIMATES_BUCKET,
  CRM_QUOTE_RANGES,
  CRM_SIZE_DESCRIPTIONS,
  CRM_SIZES,
} from '../../../constants/crm'
import type { CrmLeadSize } from '../../../types/crm'
import { leadLocale } from '../../../utils/crm'
import {
  defaultLeadTemplateValues,
  renderHtmlTemplate,
} from '../../../utils/documents'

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
    if (!isUuid(leadId))
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Invalid lead id.',
      })
    const body = await readJsonBody(ctx)
    const send = body.mode === 'send'
    const denied = await crmGate(ctx, userId, send ? 'crm.send' : 'crm.write')
    if (denied) return denied

    const size = body.size as CrmLeadSize
    const source = text(body.source, 60)
    const target = text(body.target, 60)
    if (!CRM_SIZES.includes(size) || !source || !target) {
      return useApiStatus({
        kind: 'error',
        status: 400,
        error:
          'Please choose source framework, target framework, and estimate size.',
      })
    }
    if (source === target) {
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Source and target frameworks must be different.',
      })
    }
    const lead = await loadLead(ctx, leadId)
    if (!lead)
      return useApiStatus({
        kind: 'error',
        status: 404,
        error: 'Lead not found.',
      })

    let template = fallbackEstimateHtml()
    const documentId = String(body.documentId ?? '')
    if (isUuid(documentId)) {
      const { data: doc } = await ctx.supabase
        .from('crm_documents')
        .select('kind,html_template')
        .eq('id', documentId)
        .maybeSingle()
      if (!doc || doc.kind !== 'html' || !doc.html_template) {
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'Choose an HTML document as the estimate template.',
        })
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
    if (upload.error)
      return useApiStatus({
        kind: 'error',
        status: 500,
        error: upload.error.message,
      })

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
    if (updateError)
      return useApiStatus({ kind: 'supabase', supabase: updateError })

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
      return useApiStatus({
        kind: 'body',
        body: { data: { quoteRef, path, sent: false } },
      })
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
    return useApiStatus({
      kind: 'body',
      body: {
        data: { quoteRef, path, sent, error: result.error },
      },
    })
  }
)
