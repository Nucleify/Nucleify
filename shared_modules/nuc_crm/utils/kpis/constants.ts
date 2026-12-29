import type { CrmOverviewPeriod } from '../../types/crm'

export const DAY_MS = 86_400_000

export const PERIOD_DAYS: Record<Exclude<CrmOverviewPeriod, 'all'>, number> = {
  '7d': 7,
  '14d': 14,
  '30d': 30,
  '90d': 90,
}
