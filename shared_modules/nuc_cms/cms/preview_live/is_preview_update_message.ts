import { PREVIEW_UPDATE_TYPE } from './constants'
import type { PreviewUpdateMessage } from './types'

export function isPreviewUpdateMessage(
  data: unknown
): data is PreviewUpdateMessage {
  if (!data || typeof data !== 'object') return false
  const msg = data as PreviewUpdateMessage
  return (
    msg.type === PREVIEW_UPDATE_TYPE &&
    Boolean(msg.payload) &&
    typeof msg.payload === 'object' &&
    Array.isArray(msg.payload.sections)
  )
}
