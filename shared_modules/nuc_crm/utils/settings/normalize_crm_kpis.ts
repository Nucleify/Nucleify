import { CRM_DEFAULT_KPIS, CRM_KPI_METRIC_META } from '../../constants/crm'
import type { CrmKpiMetric, NucCrmKpiInterface } from '../../types/crm'

export function normalizeCrmKpis(raw: unknown): NucCrmKpiInterface[] {
  if (!Array.isArray(raw)) return CRM_DEFAULT_KPIS.map((k) => ({ ...k }))
  const kpis: NucCrmKpiInterface[] = []
  for (const item of raw.slice(0, 24)) {
    const v = (item ?? {}) as Partial<NucCrmKpiInterface>
    if (!v.metric || !(v.metric in CRM_KPI_METRIC_META)) continue
    const metric = v.metric as CrmKpiMetric
    const target = Number(v.target)
    kpis.push({
      id:
        typeof v.id === 'string' && v.id
          ? v.id.slice(0, 64)
          : `kpi-${kpis.length + 1}`,
      title:
        typeof v.title === 'string' && v.title.trim()
          ? v.title.trim().slice(0, 120)
          : CRM_KPI_METRIC_META[metric].label,
      metric,
      operator:
        v.operator === 'lte' || v.operator === 'gte'
          ? v.operator
          : CRM_KPI_METRIC_META[metric].defaultOperator,
      target: Number.isFinite(target) ? Math.max(0, target) : 0,
    })
  }
  return kpis
}
