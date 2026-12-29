import type { CmsRedirect } from './types'

export const cmsRedirectState: {
  cache: { at: number; rows: CmsRedirect[] } | null
} = { cache: null }
