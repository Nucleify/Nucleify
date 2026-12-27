import { cmsRedirectState } from './state'

/** Test helper — clear redirect cache. */
export function clearCmsRedirectCache(): void {
  cmsRedirectState.cache = null
}
