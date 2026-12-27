export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface ListSkeletonProps {
  searchable: boolean
  chipCount: number
  options: boolean
  columns: number
  rows: number
  selectable: boolean
  rowActions: boolean
  pagination: boolean
}
