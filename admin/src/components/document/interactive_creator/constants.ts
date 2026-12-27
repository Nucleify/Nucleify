import type { BootFace } from './types'

export const BOOT_FACES: BootFace[] = [
  { id: 'ui', label: 'UI' },
  { id: 'sdk', label: 'SDK' },
  { id: 'data', label: 'Data' },
]

export const INTERACTIVE_CREATOR_DEFAULTS = {
  previewUrl: '',
  frameKey: 0,
  refreshing: false,
  loading: false,
  title: '',
  draftLabel: 'Save draft',
  publishLabel: 'Publish',
  draftDisabled: false,
  publishDisabled: false,
  unpublishDisabled: false,
  showUnpublish: false,
  livePayload: null,
  targetOrigin: '',
  status: '',
  dirty: false,
  hasDraft: false,
}
