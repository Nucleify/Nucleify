import { coalesceTitleLines } from './coalesce_title_lines'
import { SECTION_TITLE_LEGACY_PAIRS } from './constants'

/** Fold legacy lead/trail props into unified title fields on layout read/write. */
export function migrateSectionTitleProps(
  props: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...props }
  for (const [key, leadKey, trailKey] of SECTION_TITLE_LEGACY_PAIRS) {
    const joined = coalesceTitleLines(out, key, leadKey, trailKey, '')
    if (joined) out[key] = joined
    delete out[leadKey]
    delete out[trailKey]
  }
  return out
}
