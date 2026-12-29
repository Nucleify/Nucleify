import type { NucCrmSettingsInterface } from 'nuc_crm'

export interface CrmSettingsKpisProps {
  settings: NucCrmSettingsInterface
  canEdit: boolean
}

export type CrmSettingsKpisEmit = {
  (event: 'saved', settings: NucCrmSettingsInterface): void
}
