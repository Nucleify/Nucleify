import type { NucCrmLeadInterface } from 'nuc_crm'

export interface CrmLeadEstimateProps {
  lead: NucCrmLeadInterface
  canWrite: boolean
  canSend: boolean
}

export type CrmLeadEstimateEmit = {
  (event: 'changed'): void
}
