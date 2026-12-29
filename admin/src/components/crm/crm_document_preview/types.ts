import type { NucCrmDocumentInterface, NucCrmLeadInterface } from 'nuc_crm'

export interface CrmDocumentPreviewProps {
  document: NucCrmDocumentInterface | null
  leads: NucCrmLeadInterface[]
}

export type CrmDocumentPreviewEmit = {
  (event: 'close'): void
}
