import type { CrmDocumentKind, NucCrmDocumentInterface } from 'nuc_crm'

export interface CrmDocumentEditorProps {
  open: boolean
  kind: CrmDocumentKind
  document: NucCrmDocumentInterface | null
}

export type CrmDocumentEditorEmit = {
  (event: 'close'): void
  (event: 'saved', document: NucCrmDocumentInterface): void
}
