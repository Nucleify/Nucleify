import type { NucCrmLeadInterface } from '../../types/crm'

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
