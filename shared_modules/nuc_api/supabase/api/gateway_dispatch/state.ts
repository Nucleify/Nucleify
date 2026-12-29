import type { CachedServiceRoleClient } from './types'

export const serviceRoleState: {
  cachedServiceRoleClient: CachedServiceRoleClient | null
} = { cachedServiceRoleClient: null }
