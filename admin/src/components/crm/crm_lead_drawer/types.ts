import type {
  NucCrmLeadInterface,
  NucCrmPermissionsInterface,
  NucCrmPreferencesInterface,
  NucCrmSlaSettingsInterface,
} from '@shared_modules'

export interface CrmLeadDrawerProps {
  leadId: string
  allLeads: NucCrmLeadInterface[]
  owners: string[]
  permissions: NucCrmPermissionsInterface
  sla: NucCrmSlaSettingsInterface
  preferences: NucCrmPreferencesInterface
}

export type CrmLeadDrawerEmit = {
  (event: 'close'): void
  (event: 'updated', lead: NucCrmLeadInterface): void
  (event: 'removed', id: string): void
}
