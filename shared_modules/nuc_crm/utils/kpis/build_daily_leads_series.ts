import { DAY_MS } from './constants'
import { dayLabel } from './day_label'

import type {
  NucCrmLeadInterface,
  NucCrmSeriesPointInterface,
} from '../../types/crm'

export function buildDailyLeadsSeries(
  leads: NucCrmLeadInterface[],
  days = 14,
  now = new Date()
): NucCrmSeriesPointInterface[] {
  const counts = new Map<string, number>()
  for (const lead of leads) {
    const day = lead.created_at.slice(0, 10)
    counts.set(day, (counts.get(day) ?? 0) + 1)
  }
  const points: NucCrmSeriesPointInterface[] = []
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * DAY_MS)
    const iso = date.toISOString().slice(0, 10)
    points.push({
      date: iso,
      label: dayLabel(date),
      count: counts.get(iso) ?? 0,
    })
  }
  return points
}
