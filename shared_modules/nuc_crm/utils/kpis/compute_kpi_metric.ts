import { DAY_MS } from './constants'
import { share } from './share'
import { crmSizeValue, getEstimateFollowupDue, isReplyOverdue } from '../crm'

import { CRM_DEFAULT_SLA } from '../../constants/crm'
import type {
  CrmKpiMetric,
  NucCrmLeadInterface,
  NucCrmSlaSettingsInterface,
} from '../../types/crm'

export function computeKpiMetric(
  metric: CrmKpiMetric,
  leads: NucCrmLeadInterface[],
  now = new Date(),
  sla: NucCrmSlaSettingsInterface = CRM_DEFAULT_SLA
): number {
  const today = now.toISOString().slice(0, 10)
  const nowMs = now.getTime()
  const within = (days: number) =>
    leads.filter(
      (lead) => nowMs - new Date(lead.created_at).getTime() <= days * DAY_MS
    ).length
  switch (metric) {
    case 'leads_today':
      return leads.filter((lead) => lead.created_at.slice(0, 10) === today)
        .length
    case 'leads_7d':
      return within(7)
    case 'leads_30d':
      return within(30)
    case 'leads_total':
      return leads.length
    case 'overdue_replies':
      return leads.filter((lead) => isReplyOverdue(lead, now, sla)).length
    case 'won_count':
      return leads.filter((lead) => lead.stage === 'won').length
    case 'win_rate_pct': {
      const closed = leads.filter(
        (lead) => lead.stage === 'won' || lead.stage === 'lost'
      )
      return share(
        closed.filter((lead) => lead.stage === 'won').length,
        closed.length
      )
    }
    case 'reply_rate_pct':
      return share(
        leads.filter((lead) => lead.stage !== 'new').length,
        leads.length
      )
    case 'pipeline_value_usd':
      return leads
        .filter((lead) => lead.stage !== 'lost')
        .reduce((sum, lead) => sum + crmSizeValue(lead.size), 0)
    case 'estimate_followups_due':
      return leads.filter(
        (lead) => getEstimateFollowupDue(lead, now, sla) !== null
      ).length
  }
}
