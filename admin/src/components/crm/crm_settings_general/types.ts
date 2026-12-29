import type { NucCrmSettingsInterface } from 'nuc_crm'

export interface CrmSettingsGeneralProps {
  settings: NucCrmSettingsInterface
  canEdit: boolean
}

export type CrmSettingsGeneralEmit = {
  (event: 'saved', settings: NucCrmSettingsInterface): void
}
