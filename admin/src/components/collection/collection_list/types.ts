import type { AdminAction } from '../../../types/actions'

export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type CollectionColumn = {
  key: string
  label: string
  link?: boolean
  badge?: boolean
  muted?: boolean
  sortable?: boolean
}

export interface CollectionListProps {
  columns: CollectionColumn[]
  rows: Record<string, unknown>[]
  rowIdKey?: string
  linkForRow?: (row: Record<string, unknown>) => string
  emptyLabel?: string
  emptyDescription?: string
  searchable?: boolean
  searchPlaceholder?: string
  statusFilters?: { label: string; value: string }[]
  selectable?: boolean
  selected?: string[]
  bulkActions?: AdminAction[]
  rowActionsFor?: (row: Record<string, unknown>) => AdminAction[]
  storageKey?: string
  showToolbar?: boolean
  perPage?: number
  /** Keep toolbar/headers mounted; only pulse table body. */
  loading?: boolean
  /** Skeleton body rows while loading (defaults to a stable mid count). */
  skeletonRows?: number
}

export type CollectionListResolvedProps = CollectionListProps &
  Required<
    Pick<
      CollectionListProps,
      | 'rowIdKey'
      | 'emptyLabel'
      | 'emptyDescription'
      | 'searchable'
      | 'searchPlaceholder'
      | 'statusFilters'
      | 'selectable'
      | 'bulkActions'
      | 'storageKey'
      | 'showToolbar'
      | 'perPage'
      | 'loading'
      | 'skeletonRows'
    >
  >

export type CollectionListEmit = {
  (event: 'search', value: string): void
  (event: 'update:status', value: string): void
  (event: 'update:selected', ids: string[]): void
}
