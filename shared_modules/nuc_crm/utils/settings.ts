import {
  CRM_DEFAULT_KPIS,
  CRM_DEFAULT_PREFERENCES,
  CRM_DEFAULT_SLA,
  CRM_KPI_METRIC_META,
  CRM_OVERVIEW_PERIODS,
} from '../constants/crm'
import type {
  CrmKpiMetric,
  CrmOverviewPeriod,
  NucCrmKpiInterface,
  NucCrmPreferencesInterface,
  NucCrmSlaSettingsInterface,
} from '../types/crm'

function clampInt(value: unknown, min: number, max: number, fallback: number) {
  const n = Math.round(Number(value))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeCrmSla(raw: unknown): NucCrmSlaSettingsInterface {
  const v = (raw ?? {}) as Partial<NucCrmSlaSettingsInterface>
  const followupFirstDays = clampInt(
    v.followupFirstDays,
    1,
    60,
    CRM_DEFAULT_SLA.followupFirstDays
  )
  const digest = typeof v.digestEmail === 'string' ? v.digestEmail.trim() : ''
  return {
    replyOverdueDays: clampInt(
      v.replyOverdueDays,
      1,
      30,
      CRM_DEFAULT_SLA.replyOverdueDays
    ),
    followupFirstDays,
    followupSecondDays: Math.max(
      followupFirstDays + 1,
      clampInt(v.followupSecondDays, 2, 90, CRM_DEFAULT_SLA.followupSecondDays)
    ),
    digestEmail: EMAIL_RE.test(digest) ? digest : '',
  }
}

export function normalizeCrmPreferences(
  raw: unknown
): NucCrmPreferencesInterface {
  const v = (raw ?? {}) as Partial<NucCrmPreferencesInterface>
  const periods = CRM_OVERVIEW_PERIODS.map((p) => p.value)
  return {
    chartPeriod: periods.includes(v.chartPeriod as CrmOverviewPeriod)
      ? (v.chartPeriod as CrmOverviewPeriod)
      : CRM_DEFAULT_PREFERENCES.chartPeriod,
    draftLocale:
      v.draftLocale === 'en' || v.draftLocale === 'pl' ? v.draftLocale : 'auto',
  }
}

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
