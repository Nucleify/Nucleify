import {
  CRM_DEFAULT_PREFERENCES,
  CRM_OVERVIEW_PERIODS,
} from '../../constants/crm'
import type {
  CrmOverviewPeriod,
  NucCrmPreferencesInterface,
} from '../../types/crm'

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
