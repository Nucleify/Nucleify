import { cache, inflightFetch } from '../state'
import type { CacheEntry } from '../types'
import { normalizeKey } from './normalize_key'

export async function fetchPage(href: string, signal?: AbortSignal): Promise<CacheEntry> {
  const key = normalizeKey(href)
  const hit = cache.get(key)
  if (hit) return hit

  const pending = inflightFetch.get(key)
  if (pending) return pending

  const job = (async (): Promise<CacheEntry> => {
    const res = await fetch(href, {
      signal,
      headers: { Accept: 'text/html' },
      credentials: 'same-origin',
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const html = await res.text()
    const entry: CacheEntry = {
      html,
      url: res.redirected ? res.url : href,
    }
    cache.set(key, entry)
    cache.set(normalizeKey(entry.url), entry)
    return entry
  })().finally(() => {
    inflightFetch.delete(key)
  })

  inflightFetch.set(key, job)
  return job
}
