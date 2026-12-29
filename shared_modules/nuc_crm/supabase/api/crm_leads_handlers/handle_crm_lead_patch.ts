import type { ApiAuthRoute } from 'nuc_api'
import { readJsonBody, useApiStatus, whenAuth } from 'nuc_api'

import {
  crmGate,
  isUuid,
  LEAD_COLUMNS,
  logCrmActivity,
  resolveAuthorName,
} from '../crm_context'
import { parseIsoOrNull } from '../crm_lead_store'

import {
  CRM_LOST_REASON_IDS,
  CRM_SIZES,
  CRM_STAGE_IDS,
  CRM_UNASSIGNED_OWNER,
} from '../../../constants/crm'
import type {
  CrmLeadSize,
  CrmLostReason,
  CrmStage,
  NucCrmLeadInterface,
} from '../../../types/crm'

/** Stage, assignment and editable lead fields; each group logs its own activity. */
export const handleCrmLeadPatch: ApiAuthRoute = whenAuth(
  { method: 'PATCH', len: 4, path: ['admin', 'crm', 'leads'] },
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
    const body = await readJsonBody(ctx)
    const { data: current, error: loadError } = await ctx.supabase
      .from('crm_leads')
      .select(LEAD_COLUMNS)
      .eq('id', id)
      .maybeSingle()
    if (loadError)
      return useApiStatus({ kind: 'supabase', supabase: loadError })
    if (!current)
      return useApiStatus({
        kind: 'error',
        status: 404,
        error: 'Lead not found.',
      })
    const lead = current as unknown as NucCrmLeadInterface

    const updates: Record<string, unknown> = {}
    const activities: { type: string; payload: Record<string, unknown> }[] = []

    if (body.stage !== undefined) {
      const stage = body.stage as CrmStage
      if (!CRM_STAGE_IDS.includes(stage))
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'Invalid stage.',
        })
      const lostReason =
        stage === 'lost' ? (body.lostReason as CrmLostReason) : null
      if (
        stage === 'lost' &&
        !CRM_LOST_REASON_IDS.includes(lostReason as CrmLostReason)
      ) {
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'Choose a lost reason.',
        })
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
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'Next action date is invalid.',
        })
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
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'Invalid size.',
        })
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
      if (key === 'name' && !value)
        return useApiStatus({
          kind: 'error',
          status: 400,
          error: 'Name is required.',
        })
      updates[column] = value || null
    }
    if (typeof body.budgetGap === 'boolean') updates.budget_gap = body.budgetGap

    if (!Object.keys(updates).length)
      return useApiStatus({ kind: 'body', body: { data: lead } })
    updates.updated_at = new Date().toISOString()

    const { data, error } = await ctx.supabase
      .from('crm_leads')
      .update(updates)
      .eq('id', id)
      .select(LEAD_COLUMNS)
      .single()
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })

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
        return useApiStatus({
          kind: 'error',
          status: 500,
          error: 'Stage change could not be logged; reverted.',
        })
      }
    }
    return useApiStatus({ kind: 'body', body: { data } })
  }
)
