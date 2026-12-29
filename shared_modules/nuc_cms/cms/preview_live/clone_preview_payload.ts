import type { PreviewLivePayload } from './types'

/** Structured-clone-safe copy (Vue proxies cannot cross postMessage). */
export function clonePreviewPayload(
  payload: PreviewLivePayload
): PreviewLivePayload {
  return JSON.parse(JSON.stringify(payload)) as PreviewLivePayload
}
