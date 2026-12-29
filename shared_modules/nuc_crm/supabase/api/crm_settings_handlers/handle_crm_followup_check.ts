import type { ApiAuthRoute } from 'nuc_api'
import { useApiStatus, whenAuth } from 'nuc_api'

import { loadActiveLeads } from './load_active_leads'
import {
  crmGate,
  loadCrmSettings,
  logCrmActivity,
  readCrmEnv,
  sendCrmEmail,
} from '../crm_context'

import type { NucCrmLeadInterface } from '../../../types/crm'
import {
  crmStageLabel,
  getEstimateFollowupDue,
  isNextActionDue,
  isReplyOverdue,
} from '../../../utils/crm'

/** Logs first/second follow-up reminders once per lead and emails a digest when configured. */
export const handleCrmFollowupCheck: ApiAuthRoute = whenAuth(
  { method: 'POST', len: 4, path: ['admin', 'crm', 'followups', 'check'] },
  async (ctx, userId) => {
    const denied = await crmGate(ctx, userId, 'crm.write')
    if (denied) return denied
    const settings = await loadCrmSettings(ctx.supabase)
    const { leads, error } = await loadActiveLeads(ctx)
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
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

    return useApiStatus({
      kind: 'body',
      body: {
        data: {
          followups: followups.length,
          overdueReplies: overdue.length,
          nextActions: nextActions.length,
          remindersLogged: logged,
          digestSent,
          digestError,
        },
      },
    })
  }
)
