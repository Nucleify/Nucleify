import { clonePreviewPayload } from './clone_preview_payload'
import { PREVIEW_UPDATE_TYPE } from './constants'
import type { PreviewLivePayload, PreviewUpdateMessage } from './types'

export function previewUpdateMessage(
  payload: PreviewLivePayload
): PreviewUpdateMessage {
  return { type: PREVIEW_UPDATE_TYPE, payload: clonePreviewPayload(payload) }
}
