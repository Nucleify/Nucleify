import { share } from './share'
import { scoreCrmLead } from '../lead_score'

import { CRM_TIER_COLORS } from '../../constants/crm'
import type {
  NucCrmBreakdownItemInterface,
  NucCrmLeadInterface,
} from '../../types/crm'

export function buildTierBreakdown(
  leads: NucCrmLeadInterface[]
): NucCrmBreakdownItemInterface[] {
  const counts = { hot: 0, warm: 0, cold: 0 }
  for (const lead of leads) counts[scoreCrmLead(lead).tier]++
  return (['hot', 'warm', 'cold'] as const).map((tier) => ({
    key: tier,
    label: tier.charAt(0).toUpperCase() + tier.slice(1),
    count: counts[tier],
    sharePct: share(counts[tier], leads.length),
    color: CRM_TIER_COLORS[tier],
  }))
}
