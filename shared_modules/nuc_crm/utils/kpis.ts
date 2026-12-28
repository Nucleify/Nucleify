import { crmSizeValue, getEstimateFollowupDue, isReplyOverdue } from './crm'
import { scoreCrmLead } from './lead_score'

import {
  CRM_DEFAULT_SLA,
  CRM_KPI_METRIC_META,
  CRM_LANE_COLORS,
  CRM_SIZE_COLORS,
  CRM_SIZES,
  CRM_STAGE_COLORS,
  CRM_STAGES,
  CRM_TIER_COLORS,
} from '../constants/crm'
import type {
  CrmKpiMetric,
  CrmKpiUnit,
  CrmOverviewPeriod,
  NucCrmBreakdownItemInterface,
  NucCrmKpiEvaluationInterface,
  NucCrmKpiInterface,
  NucCrmLeadInterface,
  NucCrmPipelineSummaryInterface,
  NucCrmSeriesPointInterface,
  NucCrmSlaSettingsInterface,
  NucCrmVelocityInterface,
} from '../types/crm'

const DAY_MS = 86_400_000

const PERIOD_DAYS: Record<Exclude<CrmOverviewPeriod, 'all'>, number> = {
  '7d': 7,
  '14d': 14,
  '30d': 30,
  '90d': 90,
}

function share(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 100) : 0
}

function dayLabel(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}/${month}`
}

function deltaPct(total: number, prevTotal: number): number {
  if (prevTotal > 0) return Math.round(((total - prevTotal) / prevTotal) * 100)
  return total > 0 ? 100 : 0
}

function countBetween(
  leads: NucCrmLeadInterface[],
  start: number,
  end: number
): number {
  return leads.filter((lead) => {
    const t = new Date(lead.created_at).getTime()
    return t >= start && t < end
  }).length
}

export function filterLeadsByPeriod(
  leads: NucCrmLeadInterface[],
  period: CrmOverviewPeriod,
  now = new Date()
): NucCrmLeadInterface[] {
  if (period === 'all') return leads
  const cutoff = now.getTime() - PERIOD_DAYS[period] * DAY_MS
  return leads.filter((lead) => new Date(lead.created_at).getTime() >= cutoff)
}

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

export function formatKpiValue(value: number, unit: CrmKpiUnit): string {
  if (unit === 'percent') return `${value}%`
  if (unit === 'usd') {
    return value >= 1000 ? `$${Math.round(value / 1000)}k` : `$${value}`
  }
  return String(value)
}

export function evaluateCrmKpi(
  kpi: NucCrmKpiInterface,
  leads: NucCrmLeadInterface[],
  now = new Date(),
  sla: NucCrmSlaSettingsInterface = CRM_DEFAULT_SLA
): NucCrmKpiEvaluationInterface {
  const meta = CRM_KPI_METRIC_META[kpi.metric]
  const actual = computeKpiMetric(kpi.metric, leads, now, sla)
  const met =
    kpi.operator === 'gte' ? actual >= kpi.target : actual <= kpi.target
  let progressPct: number
  if (kpi.operator === 'gte') {
    progressPct =
      kpi.target <= 0
        ? 100
        : Math.min(100, Math.max(0, Math.round((actual / kpi.target) * 100)))
  } else if (met) {
    progressPct = 100
  } else if (kpi.target <= 0) {
    progressPct = 0
  } else {
    progressPct = Math.min(
      100,
      Math.max(0, Math.round((kpi.target / Math.max(actual, 1)) * 100))
    )
  }
  return {
    kpi,
    actual,
    met,
    progressPct,
    formattedActual: formatKpiValue(actual, meta.unit),
    formattedTarget: `${kpi.operator === 'gte' ? '>=' : '<='} ${formatKpiValue(kpi.target, meta.unit)}`,
    metricLabel: meta.label,
  }
}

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

export function buildStageBreakdown(
  leads: NucCrmLeadInterface[]
): NucCrmBreakdownItemInterface[] {
  return CRM_STAGES.map((stage) => {
    const matching = leads.filter((lead) => lead.stage === stage.id)
    return {
      key: stage.id,
      label: stage.label,
      count: matching.length,
      sharePct: share(matching.length, leads.length),
      color: CRM_STAGE_COLORS[stage.id],
      valueUsd: matching.reduce(
        (sum, lead) => sum + crmSizeValue(lead.size),
        0
      ),
    }
  })
}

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

export function buildSizeBreakdown(
  leads: NucCrmLeadInterface[]
): NucCrmBreakdownItemInterface[] {
  const sized = leads.filter((lead) => crmSizeValue(lead.size) > 0)
  return CRM_SIZES.map((size) => {
    const matching = sized.filter((lead) => lead.size === size)
    return {
      key: size,
      label: `Size ${size}`,
      count: matching.length,
      sharePct: share(matching.length, sized.length),
      color: CRM_SIZE_COLORS[size],
      valueUsd: matching.length * crmSizeValue(size),
    }
  })
}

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

export function buildPipelineSummary(
  leads: NucCrmLeadInterface[]
): NucCrmPipelineSummaryInterface {
  const active = leads.filter((lead) => lead.stage !== 'lost')
  const won = leads.filter((lead) => lead.stage === 'won')
  const closed = leads.filter(
    (lead) => lead.stage === 'won' || lead.stage === 'lost'
  )
  const progressed = leads.filter((lead) => lead.stage !== 'new')
  const sumValue = (list: NucCrmLeadInterface[]) =>
    list.reduce((sum, lead) => sum + crmSizeValue(lead.size), 0)
  return {
    activePipelineUsd: sumValue(active),
    wonValueUsd: sumValue(won),
    winRatePct: share(won.length, closed.length),
    replyRatePct: share(progressed.length, leads.length),
    avgScore:
      leads.length > 0
        ? Math.round(
            leads.reduce((sum, lead) => sum + scoreCrmLead(lead).score, 0) /
              leads.length
          )
        : 0,
    activeCount: active.length,
    wonCount: won.length,
  }
}
