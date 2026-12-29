import { computeKpiMetric } from './compute_kpi_metric'
import { formatKpiValue } from './format_kpi_value'

import { CRM_DEFAULT_SLA, CRM_KPI_METRIC_META } from '../../constants/crm'
import type {
  NucCrmKpiEvaluationInterface,
  NucCrmKpiInterface,
  NucCrmLeadInterface,
  NucCrmSlaSettingsInterface,
} from '../../types/crm'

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
