import type { CrmDocumentKind, NucCrmDocumentInterface } from '@shared_modules'

export interface CrmDocumentEditorProps {
  open: boolean
  kind: CrmDocumentKind
  document: NucCrmDocumentInterface | null
}

export type CrmDocumentEditorEmit = {
  (event: 'close'): void
  (event: 'saved', document: NucCrmDocumentInterface): void
}
