import { getEstimateFollowupDue } from './get_estimate_followup_due'
import { isNextActionDue } from './is_next_action_due'
import { isReplyOverdue } from './is_reply_overdue'
import type { LeadTiming } from './types'

import { CRM_DEFAULT_SLA } from '../../constants/crm'
import type { NucCrmSlaSettingsInterface } from '../../types/crm'

export function isLeadActionable(
  lead: LeadTiming,
  now = new Date(),
  sla: NucCrmSlaSettingsInterface = CRM_DEFAULT_SLA
): boolean {
  return (
    isReplyOverdue(lead, now, sla) ||
    isNextActionDue(lead, now) ||
    getEstimateFollowupDue(lead, now, sla) !== null
  )
}
