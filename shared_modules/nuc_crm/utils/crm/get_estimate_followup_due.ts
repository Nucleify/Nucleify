import { DAY_MS, FOLLOWUP_STAGES } from './constants'

import { CRM_DEFAULT_SLA } from '../../constants/crm'
import type {
  CrmFollowupMilestone,
  NucCrmLeadInterface,
  NucCrmSlaSettingsInterface,
} from '../../types/crm'

export function getEstimateFollowupDue(
  lead: Pick<NucCrmLeadInterface, 'stage'> & {
    estimate_email_sent_at?: string | null
  },
  now = new Date(),
  sla: NucCrmSlaSettingsInterface = CRM_DEFAULT_SLA
): CrmFollowupMilestone | null {
  if (!lead.estimate_email_sent_at || !FOLLOWUP_STAGES.has(lead.stage)) {
    return null
  }
  const sentMs = new Date(lead.estimate_email_sent_at).getTime()
  if (Number.isNaN(sentMs)) return null
  const elapsedDays = (now.getTime() - sentMs) / DAY_MS
  if (elapsedDays >= sla.followupSecondDays) return 'second'
  if (elapsedDays >= sla.followupFirstDays) return 'first'
  return null
}
