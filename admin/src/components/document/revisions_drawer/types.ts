export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface RevisionsDrawerProps {
  open: boolean
  revisions: { id: string; note: string; created_at: string }[]
  saving?: boolean
}

export type RevisionsDrawerEmit = {
  (event: 'close'): void
  (event: 'save'): void
  (event: 'restore', id: string): void
}
