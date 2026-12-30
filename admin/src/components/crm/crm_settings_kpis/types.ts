import type { NucCrmSettingsInterface } from '@shared_modules'

export interface CrmSettingsKpisProps {
  settings: NucCrmSettingsInterface
  canEdit: boolean
}

export type CrmSettingsKpisEmit = {
  (event: 'saved', settings: NucCrmSettingsInterface): void
}
