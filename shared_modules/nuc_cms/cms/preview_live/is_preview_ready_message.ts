import { PREVIEW_READY_TYPE } from './constants'
import type { PreviewReadyMessage } from './types'

export function isPreviewReadyMessage(
  data: unknown
): data is PreviewReadyMessage {
  return Boolean(
    data &&
      typeof data === 'object' &&
      (data as PreviewReadyMessage).type === PREVIEW_READY_TYPE
  )
}
