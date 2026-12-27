import type {
  NucCrmLeadInterface,
  NucCrmPermissionsInterface,
  NucCrmPreferencesInterface,
  NucCrmSlaSettingsInterface,
} from 'nuc_crm'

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
