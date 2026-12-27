import { share } from './share'

import type {
  NucCrmBreakdownItemInterface,
  NucCrmLeadInterface,
} from '../../types/crm'

export function buildMigrationPairsBreakdown(
  leads: NucCrmLeadInterface[],
  limit = 6
): NucCrmBreakdownItemInterface[] {
  const counts = new Map<string, number>()
  for (const lead of leads) {
    const from = String(lead.answers?.from ?? '').trim()
    const to = String(lead.answers?.to ?? '').trim()
    if (!from && !to) continue
    const pair = `${from || '?'} -> ${to || '?'}`
    counts.set(pair, (counts.get(pair) ?? 0) + 1)
  }
  const entries = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
  const total = entries.reduce((sum, [, count]) => sum + count, 0)
  return entries.map(([pair, count]) => ({
    key: pair,
    label: pair,
    count,
    sharePct: share(count, total),
    color: '#22c55e',
  }))
}
