import type { NucCrmLeadInterface } from '@shared_modules'

export interface CrmLeadCreateDialogProps {
  open: boolean
  owners: string[]
}

export type CrmLeadCreateDialogEmit = {
  (event: 'close'): void
  (event: 'created', lead: NucCrmLeadInterface): void
}
