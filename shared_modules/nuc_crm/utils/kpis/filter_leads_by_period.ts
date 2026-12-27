import { DAY_MS, PERIOD_DAYS } from './constants'

import type { CrmOverviewPeriod, NucCrmLeadInterface } from '../../types/crm'

export function filterLeadsByPeriod(
  leads: NucCrmLeadInterface[],
  period: CrmOverviewPeriod,
  now = new Date()
): NucCrmLeadInterface[] {
  if (period === 'all') return leads
  const cutoff = now.getTime() - PERIOD_DAYS[period] * DAY_MS
  return leads.filter((lead) => new Date(lead.created_at).getTime() >= cutoff)
}
