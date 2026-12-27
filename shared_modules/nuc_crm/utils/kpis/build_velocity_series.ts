import { buildDailyLeadsSeries } from './build_daily_leads_series'
import { DAY_MS, PERIOD_DAYS } from './constants'
import { countBetween } from './count_between'
import { dayLabel } from './day_label'
import { deltaPct } from './delta_pct'

import type {
  CrmOverviewPeriod,
  NucCrmLeadInterface,
  NucCrmSeriesPointInterface,
  NucCrmVelocityInterface,
} from '../../types/crm'

export function buildVelocitySeries(
  leads: NucCrmLeadInterface[],
  period: CrmOverviewPeriod,
  now = new Date()
): NucCrmVelocityInterface {
  const nowMs = now.getTime()
  if (period === '7d' || period === '14d' || period === '30d') {
    const days = PERIOD_DAYS[period]
    const points = buildDailyLeadsSeries(leads, days, now)
    const total = points.reduce((sum, p) => sum + p.count, 0)
    const prevTotal = countBetween(
      leads,
      nowMs - 2 * days * DAY_MS,
      nowMs - days * DAY_MS
    )
    return {
      points,
      total,
      prevTotal,
      deltaPct: deltaPct(total, prevTotal),
      granularity: 'day',
    }
  }
  const weeks = period === '90d' ? 13 : 12
  const points: NucCrmSeriesPointInterface[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const end = nowMs - i * 7 * DAY_MS
    const start = end - 7 * DAY_MS
    const startDate = new Date(start)
    points.push({
      date: startDate.toISOString().slice(0, 10),
      label: dayLabel(startDate),
      count: countBetween(leads, start, end),
    })
  }
  if (period === 'all') {
    return {
      points,
      total: leads.length,
      prevTotal: null,
      deltaPct: null,
      granularity: 'week',
    }
  }
  const total = points.reduce((sum, p) => sum + p.count, 0)
  const prevTotal = countBetween(
    leads,
    nowMs - 180 * DAY_MS,
    nowMs - 90 * DAY_MS
  )
  return {
    points,
    total,
    prevTotal,
    deltaPct: deltaPct(total, prevTotal),
    granularity: 'week',
  }
}
