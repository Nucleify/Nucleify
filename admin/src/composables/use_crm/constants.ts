import {
  CRM_DEFAULT_KPIS,
  CRM_DEFAULT_PREFERENCES,
  CRM_DEFAULT_SLA,
  type NucCrmPermissionsInterface,
  type NucCrmSettingsInterface,
} from '@shared_modules'

export const NO_PERMISSIONS: NucCrmPermissionsInterface = {
  read: false,
  write: false,
  send: false,
  documents: false,
  settings: false,
}

export const DEFAULT_SETTINGS: NucCrmSettingsInterface = {
  sla: { ...CRM_DEFAULT_SLA },
  preferences: { ...CRM_DEFAULT_PREFERENCES },
  kpis: CRM_DEFAULT_KPIS.map((kpi) => ({ ...kpi })),
}
