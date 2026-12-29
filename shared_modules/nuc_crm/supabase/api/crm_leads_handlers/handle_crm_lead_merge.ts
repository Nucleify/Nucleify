import type { ApiAuthRoute } from 'nuc_api'
import { readJsonBody, useApiStatus, whenAuth } from 'nuc_api'

import {
  crmGate,
  isUuid,
  LEAD_COLUMNS,
  logCrmActivity,
  resolveAuthorName,
} from '../crm_context'

import { CRM_UNASSIGNED_OWNER } from '../../../constants/crm'
import type { NucCrmLeadInterface } from '../../../types/crm'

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
      return useApiStatus({
        kind: 'error',
        status: 400,
        error: 'Invalid merge payload.',
      })
    }
    const { data: rows, error } = await ctx.supabase
      .from('crm_leads')
      .select(LEAD_COLUMNS)
      .in('id', [primaryId, duplicateId])
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    const list = (rows ?? []) as unknown as NucCrmLeadInterface[]
    const primary = list.find((row) => row.id === primaryId)
    const duplicate = list.find((row) => row.id === duplicateId)
    if (!primary || !duplicate)
      return useApiStatus({
        kind: 'error',
        status: 404,
        error: 'Lead not found.',
      })

    for (const table of [
      'crm_lead_activities',
      'crm_outbound_messages',
      'crm_reply_drafts',
    ]) {
      const moved = await ctx.supabase
        .from(table)
        .update({ lead_id: primaryId })
        .eq('lead_id', duplicateId)
      if (moved.error)
        return useApiStatus({ kind: 'supabase', supabase: moved.error })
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
    if (updateError)
      return useApiStatus({ kind: 'supabase', supabase: updateError })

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
    if (deleteError)
      return useApiStatus({ kind: 'supabase', supabase: deleteError })
    if (!primary.quote_ref && duplicate.quote_ref) {
      await ctx.supabase
        .from('crm_leads')
        .update({ quote_ref: duplicate.quote_ref })
        .eq('id', primaryId)
    }
    return useApiStatus({
      kind: 'body',
      body: { data: { primaryId, removedId: duplicateId } },
    })
  }
)
