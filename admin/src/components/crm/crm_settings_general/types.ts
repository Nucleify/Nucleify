import type { NucCrmSettingsInterface } from '@shared_modules'

export interface CrmSettingsGeneralProps {
  settings: NucCrmSettingsInterface
  canEdit: boolean
}

export type CrmSettingsGeneralEmit = {
  (event: 'saved', settings: NucCrmSettingsInterface): void
}
