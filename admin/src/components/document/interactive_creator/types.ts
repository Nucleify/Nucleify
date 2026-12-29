import type { NucHomeModuleLaneId, PreviewLivePayload } from '@shared_modules'

export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type BootFace = { id: NucHomeModuleLaneId; label: string }

export interface InteractiveCreatorProps {
  previewUrl?: string
  frameKey?: string | number
  refreshing?: boolean
  /** Full sidebar gate — spinner only until doc/fields are ready. */
  loading?: boolean
  title?: string
  draftLabel?: string
  publishLabel?: string
  draftDisabled?: boolean
  publishDisabled?: boolean
  unpublishDisabled?: boolean
  showUnpublish?: boolean
  livePayload?: PreviewLivePayload | null
  targetOrigin?: string
  status?: string
  dirty?: boolean
  hasDraft?: boolean
}

export type InteractiveCreatorEmit = {
  (event: 'refresh'): void
  (event: 'exit'): void
  (event: 'save-draft'): void
  (event: 'publish'): void
  (event: 'unpublish'): void
}
