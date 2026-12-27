import type { NucCrmLeadInterface } from 'nuc_crm'

export interface CrmLeadCreateDialogProps {
  open: boolean
  owners: string[]
}

export type CrmLeadCreateDialogEmit = {
  (event: 'close'): void
  (event: 'created', lead: NucCrmLeadInterface): void
}
