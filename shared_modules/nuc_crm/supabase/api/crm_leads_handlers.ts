import type { ApiAuthRoute } from 'nuc_api'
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
  resolveAuthorName,
} from './crm_context'
import {
  contactSubmissionToLead,
  createCrmLead,
  parseIsoOrNull,
  parseManualLeadBody,
} from './crm_lead_store'

import {
  CRM_ESTIMATES_BUCKET,
  CRM_LOST_REASON_IDS,
  CRM_SIZES,
  CRM_STAGE_IDS,
  CRM_UNASSIGNED_OWNER,
} from '../../constants/crm'
import type {
  CrmLeadSize,
  CrmLostReason,
  CrmStage,
  NucCrmLeadInterface,
} from '../../types/crm'

const LEADS_LIMIT = 2000

export const handleCrmLeadsList: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'leads'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const { data, error } = await ctx.supabase
      .from('crm_leads')
      .select(LEAD_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(LEADS_LIMIT)
    if (error) return fromSupabaseError(error)
    return apiBody({ data: data ?? [] })
  }
)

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

export const handleCrmLeadGet: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 4, path: ['admin', 'crm', 'leads'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id)) return apiError(400, 'Invalid lead id.')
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
    if (lead.error) return fromSupabaseError(lead.error)
    if (!lead.data) return apiError(404, 'Lead not found.')
    return apiBody({
      data: {
        lead: lead.data,
        activities: activities.data ?? [],
        messages: messages.data ?? [],
        drafts: drafts.data ?? [],
      },
    })
  }
)

/** Stage, assignment and editable lead fields; each group logs its own activity. */
export const handleCrmLeadPatch: ApiAuthRoute = whenAuth(
  { method: 'PATCH', len: 4, path: ['admin', 'crm', 'leads'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.write')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id)) return apiError(400, 'Invalid lead id.')
    const body = await readJsonBody(ctx)
    const { data: current, error: loadError } = await ctx.supabase
      .from('crm_leads')
      .select(LEAD_COLUMNS)
      .eq('id', id)
      .maybeSingle()
    if (loadError) return fromSupabaseError(loadError)
    if (!current) return apiError(404, 'Lead not found.')
    const lead = current as unknown as NucCrmLeadInterface

    const updates: Record<string, unknown> = {}
    const activities: { type: string; payload: Record<string, unknown> }[] = []

    if (body.stage !== undefined) {
      const stage = body.stage as CrmStage
      if (!CRM_STAGE_IDS.includes(stage)) return apiError(400, 'Invalid stage.')
      const lostReason =
        stage === 'lost' ? (body.lostReason as CrmLostReason) : null
      if (
        stage === 'lost' &&
        !CRM_LOST_REASON_IDS.includes(lostReason as CrmLostReason)
      ) {
        return apiError(400, 'Choose a lost reason.')
      }
      if (stage !== lead.stage || lostReason !== lead.lost_reason) {
        updates.stage = stage
        updates.lost_reason = lostReason
        activities.push({
          type: 'stage_changed',
          payload: { from: lead.stage, to: stage, lost_reason: lostReason },
        })
      }
    }

    if (body.owner !== undefined || body.nextActionAt !== undefined) {
      const owner =
        body.owner === undefined
          ? lead.owner
          : String(body.owner ?? '')
              .trim()
              .slice(0, 120) || CRM_UNASSIGNED_OWNER
      const nextActionAt =
        body.nextActionAt === undefined
          ? lead.next_action_at
          : parseIsoOrNull(body.nextActionAt)
      if (nextActionAt === undefined) {
        return apiError(400, 'Next action date is invalid.')
      }
      updates.owner = owner
      updates.next_action_at = nextActionAt
      activities.push({
        type: 'assignment_updated',
        payload: { owner, next_action_at: nextActionAt },
      })
    }

    if (body.size !== undefined) {
      const size = body.size === '' || body.size === null ? null : body.size
      if (size !== null && !CRM_SIZES.includes(size as CrmLeadSize)) {
        return apiError(400, 'Invalid size.')
      }
      updates.size = size
    }
    for (const [key, column, max] of [
      ['company', 'company', 200],
      ['name', 'name', 200],
    ] as const) {
      if (body[key] === undefined) continue
      const value = String(body[key] ?? '')
        .trim()
        .slice(0, max)
      if (key === 'name' && !value) return apiError(400, 'Name is required.')
      updates[column] = value || null
    }
    if (typeof body.budgetGap === 'boolean') updates.budget_gap = body.budgetGap

    if (!Object.keys(updates).length) return apiBody({ data: lead })
    updates.updated_at = new Date().toISOString()

    const { data, error } = await ctx.supabase
      .from('crm_leads')
      .update(updates)
      .eq('id', id)
      .select(LEAD_COLUMNS)
      .single()
    if (error) return fromSupabaseError(error)

    const author = await resolveAuthorName(ctx.supabase, userId)
    for (const activity of activities) {
      const logError = await logCrmActivity(
        ctx.supabase,
        id,
        activity.type,
        author,
        activity.payload
      )
      if (logError && activity.type === 'stage_changed') {
        await ctx.supabase
          .from('crm_leads')
          .update({ stage: lead.stage, lost_reason: lead.lost_reason })
          .eq('id', id)
        return apiError(500, 'Stage change could not be logged; reverted.')
      }
    }
    return apiBody({ data })
  }
)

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

export const handleCrmLeadMerge: ApiAuthRoute = whenAuth(
  {
    method: 'POST',
    len: 5,
    path: ['admin', 'crm', 'leads', undefined, 'merge'],
  },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.write')
    if (denied) return denied
    const primaryId = ctx.segments[3]
    const body = await readJsonBody(ctx)
    const duplicateId = String(body.duplicateId ?? '')
    if (
      !isUuid(primaryId) ||
      !isUuid(duplicateId) ||
      primaryId === duplicateId
    ) {
      return apiError(400, 'Invalid merge payload.')
    }
    const { data: rows, error } = await ctx.supabase
      .from('crm_leads')
      .select(LEAD_COLUMNS)
      .in('id', [primaryId, duplicateId])
    if (error) return fromSupabaseError(error)
    const list = (rows ?? []) as unknown as NucCrmLeadInterface[]
    const primary = list.find((row) => row.id === primaryId)
    const duplicate = list.find((row) => row.id === duplicateId)
    if (!primary || !duplicate) return apiError(404, 'Lead not found.')

    for (const table of [
      'crm_lead_activities',
      'crm_outbound_messages',
      'crm_reply_drafts',
    ]) {
      const moved = await ctx.supabase
        .from(table)
        .update({ lead_id: primaryId })
        .eq('lead_id', duplicateId)
      if (moved.error) return fromSupabaseError(moved.error)
    }

    const primaryMsg = primary.message?.trim() ?? ''
    const dupMsg = duplicate.message?.trim() ?? ''
    const message =
      dupMsg && dupMsg !== primaryMsg
        ? primaryMsg
          ? `${primaryMsg}\n\n--- Merged duplicate (${duplicate.lane}, ${duplicate.created_at.slice(0, 10)}) ---\n${dupMsg}`
          : dupMsg
        : primaryMsg
    const { error: updateError } = await ctx.supabase
      .from('crm_leads')
      .update({
        company: primary.company || duplicate.company,
        sender_type: primary.sender_type || duplicate.sender_type,
        size: primary.size || duplicate.size,
        quote_ref: primary.quote_ref || null,
        estimate_path: primary.estimate_path || duplicate.estimate_path,
        estimate_email_sent_at:
          primary.estimate_email_sent_at || duplicate.estimate_email_sent_at,
        next_action_at: primary.next_action_at || duplicate.next_action_at,
        owner:
          primary.owner !== CRM_UNASSIGNED_OWNER
            ? primary.owner
            : duplicate.owner,
        answers: { ...(duplicate.answers ?? {}), ...(primary.answers ?? {}) },
        message,
        updated_at: new Date().toISOString(),
      })
      .eq('id', primaryId)
    if (updateError) return fromSupabaseError(updateError)

    const author = await resolveAuthorName(ctx.supabase, userId)
    await logCrmActivity(ctx.supabase, primaryId, 'merged_duplicate', author, {
      merged_lead_id: duplicateId,
      merged_lane: duplicate.lane,
      merged_stage: duplicate.stage,
      merged_quote_ref: duplicate.quote_ref,
      merged_created_at: duplicate.created_at,
    })
    const { error: deleteError } = await ctx.supabase
      .from('crm_leads')
      .delete()
      .eq('id', duplicateId)
    if (deleteError) return fromSupabaseError(deleteError)
    if (!primary.quote_ref && duplicate.quote_ref) {
      await ctx.supabase
        .from('crm_leads')
        .update({ quote_ref: duplicate.quote_ref })
        .eq('id', primaryId)
    }
    return apiBody({ data: { primaryId, removedId: duplicateId } })
  }
)

/** `?mode=anonymise` keeps the row for pipeline stats; default deletes it. */
export const handleCrmLeadDelete: ApiAuthRoute = whenAuth(
  { method: 'DELETE', len: 4, path: ['admin', 'crm', 'leads'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.write')
    if (denied) return denied
    const id = ctx.segments[3]
    if (!isUuid(id)) return apiError(400, 'Invalid lead id.')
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
      if (error) return fromSupabaseError(error)
      return apiBody({ data: { deleted: true } })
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
    if (error) return fromSupabaseError(error)
    await ctx.supabase.from('crm_outbound_messages').delete().eq('lead_id', id)
    await ctx.supabase.from('crm_reply_drafts').delete().eq('lead_id', id)
    await ctx.supabase.from('crm_lead_activities').delete().eq('lead_id', id)
    const author = await resolveAuthorName(ctx.supabase, userId)
    await logCrmActivity(ctx.supabase, id, 'lead_anonymised', author)
    return apiBody({ data: { anonymised: true } })
  }
)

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

/** Submission id → lead id for every converted contact message. */
export const handleCrmContactLinks: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'contact'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const { data, error } = await ctx.supabase
      .from('crm_leads')
      .select('id,contact_submission_id')
      .not('contact_submission_id', 'is', null)
      .limit(LEADS_LIMIT)
    if (error) return fromSupabaseError(error)
    const links: Record<string, string> = {}
    for (const row of data ?? []) {
      links[String(row.contact_submission_id)] = String(row.id)
    }
    return apiBody({ data: links })
  }
)
