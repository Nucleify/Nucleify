/**
 * Prefer a single multiline title from CMS; else join legacy lead/trail fields
 * with a newline so Enter in one textarea drives line breaks.
 */
export function coalesceTitleLines(
  props: Record<string, unknown> | undefined | null,
  key: string,
  leadKey: string,
  trailKey: string,
  fallback: string
): string {
  const unified = props?.[key]
  if (typeof unified === 'string' && unified.length > 0) return unified
  const lead = props?.[leadKey]
  const trail = props?.[trailKey]
  const parts = [lead, trail].filter(
    (s): s is string => typeof s === 'string' && s.length > 0
  )
  if (parts.length > 0) return parts.join('\n')
  return fallback
}
