import { share } from './share'

import { CRM_LANE_COLORS } from '../../constants/crm'
import type {
  NucCrmBreakdownItemInterface,
  NucCrmLeadInterface,
} from '../../types/crm'

export function buildLaneBreakdown(
  leads: NucCrmLeadInterface[]
): NucCrmBreakdownItemInterface[] {
  const counts = new Map<string, number>()
  for (const lead of leads) {
    const key = lead.lane || 'other'
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({
      key,
      label: key.charAt(0).toUpperCase() + key.slice(1),
      count,
      sharePct: share(count, leads.length),
      color: CRM_LANE_COLORS[key] ?? '#64748b',
    }))
}
