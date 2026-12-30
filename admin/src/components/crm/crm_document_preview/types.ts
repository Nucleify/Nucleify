import type { NucCrmDocumentInterface, NucCrmLeadInterface } from '@shared_modules'

export interface CrmDocumentPreviewProps {
  document: NucCrmDocumentInterface | null
  leads: NucCrmLeadInterface[]
}

export type CrmDocumentPreviewEmit = {
  (event: 'close'): void
}
