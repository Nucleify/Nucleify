import { TTL_MS } from './constants'
import { cmsRedirectState } from './state'
import type { CmsRedirect } from './types'

export async function loadCmsRedirects(
  fetchRows: () => Promise<CmsRedirect[]>
): Promise<CmsRedirect[]> {
  const now = Date.now()
  if (cmsRedirectState.cache && now - cmsRedirectState.cache.at < TTL_MS)
    return cmsRedirectState.cache.rows
  try {
    const rows = await fetchRows()
    cmsRedirectState.cache = { at: now, rows }
    return rows
  } catch {
    return cmsRedirectState.cache?.rows ?? []
  }
}
