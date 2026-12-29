import { coalesceTitleLines } from './coalesce_title_lines'

/** Apply coalesceTitleLines onto a merged copy bag for known legacy pairs. */
export function applyLegacyTitleLines(
  bag: Record<string, string>,
  props: Record<string, unknown> | undefined | null,
  pairs: ReadonlyArray<readonly [string, string, string]>
): Record<string, string> {
  const out = { ...bag }
  for (const [key, leadKey, trailKey] of pairs) {
    out[key] = coalesceTitleLines(props, key, leadKey, trailKey, bag[key] ?? '')
  }
  return out
}
