import type { AdminSearchHit } from './types'

/** Merge nav shortcuts first, then API hits (dedupe by to+title for nav). */
export function mergeSearchHits(
  nav: AdminSearchHit[],
  api: AdminSearchHit[],
  limit = 24
): AdminSearchHit[] {
  const seen = new Set<string>()
  const out: AdminSearchHit[] = []
  for (const hit of [...nav, ...api]) {
    const key =
      hit.kind === 'navigate'
        ? `nav:${hit.to}`
        : `${hit.kind}:${hit.id}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(hit)
    if (out.length >= limit) break
  }
  return out
}
