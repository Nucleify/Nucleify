import { CRM_SIZES } from '../constants/crm'
import type { NucCrmLeadInterface } from '../types/crm'

export type CrmReportLead = Pick<
  NucCrmLeadInterface,
  'created_at' | 'lane' | 'size' | 'utm'
>

export interface NucCrmFunnelWeekRowInterface {
  week: string
  byLane: Record<string, number>
  total: number
}

export interface NucCrmFunnelReportInterface {
  weekRows: NucCrmFunnelWeekRowInterface[]
  sizes: Record<string, number>
  sources: Record<string, number>
  angles: Record<string, number>
  landingPaths: Record<string, number>
  referrers: Record<string, number>
  total: number
}

export function extractReferrerHost(referrer: string | undefined): string {
  if (!referrer?.trim()) return ''
  try {
    return new URL(referrer).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/** Monday (UTC) of the week a lead arrived, as YYYY-MM-DD. */
export function weekStart(iso: string): string {
  const date = new Date(iso)
  const offset = (date.getUTCDay() + 6) % 7
  date.setUTCDate(date.getUTCDate() - offset)
  return date.toISOString().slice(0, 10)
}

function bump(map: Record<string, number>, key: string) {
  map[key] = (map[key] ?? 0) + 1
}

export function funnelReport(
  leads: CrmReportLead[]
): NucCrmFunnelReportInterface {
  const weeks: Record<string, Record<string, number>> = {}
  const sizes: Record<string, number> = Object.fromEntries(
    CRM_SIZES.map((size) => [size, 0])
  )
  const sources: Record<string, number> = {}
  const angles: Record<string, number> = {}
  const landingPaths: Record<string, number> = {}
  const referrers: Record<string, number> = {}

  for (const lead of leads) {
    const week = weekStart(lead.created_at)
    weeks[week] ??= {}
    bump(weeks[week], lead.lane)
    if (lead.lane === 'quote' && lead.size && lead.size in sizes) {
      bump(sizes, lead.size)
    }
    bump(sources, lead.utm?.utm_source || '(direct / none)')
    if (lead.utm?.angle) bump(angles, lead.utm.angle)
    if (lead.utm?.landing_path) bump(landingPaths, lead.utm.landing_path)
    const host = extractReferrerHost(lead.utm?.referrer)
    if (host) bump(referrers, host)
  }

  const weekRows = Object.entries(weeks)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([week, byLane]) => ({
      week,
      byLane,
      total: Object.values(byLane).reduce((a, b) => a + b, 0),
    }))

  return {
    weekRows,
    sizes,
    sources,
    angles,
    landingPaths,
    referrers,
    total: leads.length,
  }
}

export function sortedCounts(map: Record<string, number>): [string, number][] {
  return Object.entries(map).sort((a, b) => b[1] - a[1])
}
