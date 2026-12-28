import { CONCURRENCY } from '../constants'
import { cache, inflightFetch } from '../state'
import { fetchPage } from './fetch_page'
import { normalizeKey } from './normalize_key'
import { sameOrigin } from './same_origin'

export async function warmCache(hrefs: string[]): Promise<void> {
  const queue = hrefs
    .filter((h) => sameOrigin(h))
    .map((h) => normalizeKey(h))
    .filter((key, i, arr) => arr.indexOf(key) === i)
    .filter((key) => !cache.has(key) && !inflightFetch.has(key))

  let cursor = 0
  async function worker(): Promise<void> {
    while (cursor < queue.length) {
      const key = queue[cursor++]!
      try {
        await fetchPage(key)
      } catch {
        // Ignore preload failures - click will retry / hard-navigate.
      }
    }
  }

  const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker())
  await Promise.all(workers)
}
