import type { NucCrmLeadInterface } from '@shared_modules'

export interface CrmLeadEstimateProps {
  lead: NucCrmLeadInterface
  canWrite: boolean
  canSend: boolean
}

export type CrmLeadEstimateEmit = {
  (event: 'changed'): void
}
