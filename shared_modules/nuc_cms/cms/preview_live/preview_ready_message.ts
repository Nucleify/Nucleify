import { PREVIEW_READY_TYPE } from './constants'
import type { PreviewReadyMessage } from './types'

export function previewReadyMessage(): PreviewReadyMessage {
  return { type: PREVIEW_READY_TYPE }
}
