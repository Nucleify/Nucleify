import type { CrmKpiUnit } from '../../types/crm'

export function formatKpiValue(value: number, unit: CrmKpiUnit): string {
  if (unit === 'percent') return `${value}%`
  if (unit === 'usd') {
    return value >= 1000 ? `$${Math.round(value / 1000)}k` : `$${value}`
  }
  return String(value)
}
