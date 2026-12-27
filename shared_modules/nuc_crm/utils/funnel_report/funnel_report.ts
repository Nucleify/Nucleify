import { bump } from './bump'
import { extractReferrerHost } from './extract_referrer_host'
import type { CrmReportLead, NucCrmFunnelReportInterface } from './types'
import { weekStart } from './week_start'

import { CRM_SIZES } from '../../constants/crm'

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
