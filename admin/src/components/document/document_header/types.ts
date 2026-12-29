import type { AdminAction } from '../../../types/actions'

export interface DocumentHeaderProps {
  title: string
  meta?: string
  status?: string
  dirty?: boolean
  savedAt?: string
  crumbs?: { label: string; to?: string }[]
  draftLabel?: string
  publishLabel?: string
  previewDisabled?: boolean
  draftDisabled?: boolean
  publishDisabled?: boolean
  unpublishDisabled?: boolean
  showUnpublish?: boolean
  more?: AdminAction[]
}

export type DocumentHeaderEmit = {
  (event: 'preview'): void
  (event: 'save-draft'): void
  (event: 'publish'): void
  (event: 'unpublish'): void
}
