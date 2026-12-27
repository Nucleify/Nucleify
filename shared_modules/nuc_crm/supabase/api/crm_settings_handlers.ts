import { getHeader, getQuery } from 'h3'

import type { ApiAuthRoute, ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiBody,
  apiError,
  apiNotHandled,
  fromSupabaseError,
  readJsonBody,
  whenAuth,
} from 'nuc_api'

import {
  crmGate,
  LEAD_COLUMNS,
  listCrmOwners,
  loadCrmSettings,
  logCrmActivity,
  readCrmEnv,
  readCrmSetting,
  resolveAuthorName,
  resolveCrmPermissions,
  sendCrmEmail,
  writeCrmSetting,
} from './crm_context'

import { CRM_SETTINGS_KEYS } from '../../constants/crm'
import type {
  NucCrmIntegrationsInterface,
  NucCrmLeadInterface,
} from '../../types/crm'
import {
  crmStageLabel,
  getEstimateFollowupDue,
  isLeadActionable,
  isNextActionDue,
  isReplyOverdue,
} from '../../utils/crm'
import {
  filterKnowledgeArticles,
  knowledgeToMarkdown,
  parseKnowledgeBase,
} from '../../utils/knowledge_base'
import {
  normalizeCrmKpis,
  normalizeCrmPreferences,
  normalizeCrmSla,
} from '../../utils/settings'

async function loadActiveLeads(ctx: ApiContext) {
  const { data, error } = await ctx.supabase
    .from('crm_leads')
    .select(LEAD_COLUMNS)
    .not('stage', 'in', '(won,lost)')
    .limit(2000)
  return {
    leads: (data ?? []) as unknown as NucCrmLeadInterface[],
    error,
  }
}

/** Permissions, owner options, settings and rail badge counts in one call. */
export const handleCrmSummary: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'summary'] },
  async (ctx, userId) => {
    const permissions = await resolveCrmPermissions(ctx.supabase, userId)
    if (!permissions.read) return apiError(403, 'Missing permission: crm.read')
    const [owners, settings, total, active] = await Promise.all([
      listCrmOwners(ctx.supabase),
      loadCrmSettings(ctx.supabase),
      ctx.supabase
        .from('crm_leads')
        .select('id', { count: 'exact', head: true }),
      loadActiveLeads(ctx),
    ])
    const now = new Date()
    return apiBody({
      data: {
        permissions,
        owners,
        settings,
        counts: {
          leads: total.count ?? 0,
          overdueReplies: active.leads.filter((lead) =>
            isReplyOverdue(lead, now, settings.sla)
          ).length,
          actionable: active.leads.filter((lead) =>
            isLeadActionable(lead, now, settings.sla)
          ).length,
        },
      },
    })
  }
)

export const handleCrmSettingsGet: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'settings'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    return apiBody({ data: await loadCrmSettings(ctx.supabase) })
  }
)

export const handleCrmSettingsPatch: ApiAuthRoute = whenAuth(
  { method: 'PATCH', len: 3, path: ['admin', 'crm', 'settings'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.settings.write')
    if (denied) return denied
    const body = await readJsonBody(ctx)
    const author = await resolveAuthorName(ctx.supabase, userId)
    const writes: [string, unknown][] = []
    if (body.sla !== undefined) {
      writes.push([CRM_SETTINGS_KEYS.sla, normalizeCrmSla(body.sla)])
    }
    if (body.preferences !== undefined) {
      writes.push([
        CRM_SETTINGS_KEYS.preferences,
        normalizeCrmPreferences(body.preferences),
      ])
    }
    if (body.kpis !== undefined) {
      writes.push([CRM_SETTINGS_KEYS.kpis, normalizeCrmKpis(body.kpis)])
    }
    for (const [key, value] of writes) {
      const error = await writeCrmSetting(ctx.supabase, key, value, author)
      if (error) return apiError(500, error)
    }
    return apiBody({ data: await loadCrmSettings(ctx.supabase) })
  }
)

export const handleCrmKnowledgeGet: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'knowledge'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const raw = await readCrmSetting(ctx.supabase, CRM_SETTINGS_KEYS.knowledge)
    return apiBody({ data: parseKnowledgeBase(raw) })
  }
)

export const handleCrmKnowledgePut: ApiAuthRoute = whenAuth(
  { method: 'PUT', len: 3, path: ['admin', 'crm', 'knowledge'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.settings.write')
    if (denied) return denied
    const body = await readJsonBody(ctx)
    const base = parseKnowledgeBase(body.base ?? body)
    if (JSON.stringify(base).length > 1024 * 1024) {
      return apiError(400, 'Knowledge base must not exceed 1 MB.')
    }
    const author = await resolveAuthorName(ctx.supabase, userId)
    const error = await writeCrmSetting(
      ctx.supabase,
      CRM_SETTINGS_KEYS.knowledge,
      base,
      author
    )
    if (error) return apiError(500, error)
    return apiBody({ data: base })
  }
)

export const handleCrmIntegrations: ApiAuthRoute = whenAuth(
  { method: 'GET', len: 3, path: ['admin', 'crm', 'integrations'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.read')
    if (denied) return denied
    const env = readCrmEnv(ctx)
    const { error } = await ctx.supabase
      .from('crm_settings')
      .select('key', { head: true, count: 'exact' })
    const data: NucCrmIntegrationsInterface = {
      supabase: !error,
      resend: Boolean(env.resendKey && env.from),
      resendFrom: env.from,
      resendReplyTo: env.replyTo,
      knowledgeApiToken: Boolean(env.knowledgeApiToken),
    }
    return apiBody({ data })
  }
)

/** Logs first/second follow-up reminders once per lead and emails a digest when configured. */
export const handleCrmFollowupCheck: ApiAuthRoute = whenAuth(
  { method: 'POST', len: 4, path: ['admin', 'crm', 'followups', 'check'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.write')
    if (denied) return denied
    const settings = await loadCrmSettings(ctx.supabase)
    const { leads, error } = await loadActiveLeads(ctx)
    if (error) return fromSupabaseError(error)
    const now = new Date()
    const followups = leads
      .map((lead) => ({
        lead,
        due: getEstimateFollowupDue(lead, now, settings.sla),
      }))
      .filter((row) => row.due !== null)
    const overdue = leads.filter((lead) =>
      isReplyOverdue(lead, now, settings.sla)
    )
    const nextActions = leads.filter((lead) => isNextActionDue(lead, now))

    let logged = 0
    if (followups.length) {
      const { data: existing } = await ctx.supabase
        .from('crm_lead_activities')
        .select('lead_id,type')
        .in(
          'lead_id',
          followups.map((row) => row.lead.id)
        )
        .in('type', ['followup_reminder_first', 'followup_reminder_second'])
      const seen = new Set(
        (existing ?? []).map((row) => `${row.lead_id}:${row.type}`)
      )
      for (const row of followups) {
        const type = `followup_reminder_${row.due}`
        if (seen.has(`${row.lead.id}:${type}`)) continue
        await logCrmActivity(ctx.supabase, row.lead.id, type, 'system', {
          estimate_email_sent_at: row.lead.estimate_email_sent_at,
        })
        logged++
      }
    }

    let digestSent = false
    let digestError: string | null = null
    const total = followups.length + overdue.length + nextActions.length
    if (settings.sla.digestEmail && total > 0) {
      const line = (lead: NucCrmLeadInterface) =>
        `- ${lead.name} <${lead.email}> · ${crmStageLabel(lead.stage)} · ${lead.owner}`
      const sections = [
        overdue.length
          ? `Overdue replies (${overdue.length}):\n${overdue.map(line).join('\n')}`
          : '',
        followups.length
          ? `Estimate follow-ups (${followups.length}):\n${followups.map((row) => line(row.lead)).join('\n')}`
          : '',
        nextActions.length
          ? `Next actions due (${nextActions.length}):\n${nextActions.map(line).join('\n')}`
          : '',
      ].filter(Boolean)
      const result = await sendCrmEmail(readCrmEnv(ctx), {
        to: settings.sla.digestEmail,
        subject: `CRM digest: ${total} lead${total === 1 ? '' : 's'} need attention`,
        text: sections.join('\n\n'),
      })
      digestSent = !result.error
      digestError = result.error
    }

    return apiBody({
      data: {
        followups: followups.length,
        overdueReplies: overdue.length,
        nextActions: nextActions.length,
        remindersLogged: logged,
        digestSent,
        digestError,
      },
    })
  }
)

function bearerToken(ctx: ApiContext): string {
  const header = String(getHeader(ctx.event, 'authorization') ?? '')
  return header.toLowerCase().startsWith('bearer ')
    ? header.slice(7).trim()
    : ''
}

function safeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/**
 * `GET /api/crm-knowledge` for external tools, authorised by
 * `Authorization: Bearer $NUXT_KNOWLEDGE_API_TOKEN`. Query: `folder`, `q`, `format=markdown`.
 */
export async function handleCrmKnowledgePublic(
  ctx: ApiContext
): Promise<ApiHandlerResult> {
  if (ctx.segments[0] !== 'crm-knowledge' || ctx.segments.length !== 1) {
    return apiNotHandled()
  }
  if (ctx.method !== 'GET') return apiError(405, 'Method not allowed')
  const expected = readCrmEnv(ctx).knowledgeApiToken
  if (!expected) return apiError(503, 'Knowledge API is not configured.')
  if (!safeEqual(bearerToken(ctx), expected)) {
    return apiError(401, 'Invalid knowledge API token.')
  }
  const raw = await readCrmSetting(ctx.supabase, CRM_SETTINGS_KEYS.knowledge)
  const base = parseKnowledgeBase(raw)
  const query = getQuery(ctx.event)
  const folder = typeof query.folder === 'string' ? query.folder : ''
  const folderId =
    base.folders.find((f) => f.id === folder || f.name === folder)?.id ??
    (folder ? '__none__' : '')
  const articles = filterKnowledgeArticles(base, {
    folderId: folderId || undefined,
    query: typeof query.q === 'string' ? query.q : '',
  })
  if (query.format === 'markdown') {
    return apiBody({ data: { markdown: knowledgeToMarkdown(base, articles) } })
  }
  return apiBody({ data: { folders: base.folders, articles } })
}
