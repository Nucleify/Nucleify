import type { CacheEntry } from './types'

export const cache = new Map<string, CacheEntry>()
export const inflightFetch = new Map<string, Promise<CacheEntry>>()
export const softNavState = { navToken: 0 }
