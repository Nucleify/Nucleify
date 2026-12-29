import { resolveSectionAnchor } from '../default_pages'
import { isSectionVisible } from '../use_section_props'
import type { PageSection } from '../validate_layout'

/**
 * Map CMS section id → unique DOM / rail anchor.
 * Duplicate widget types get `-2`, `-3`, … so rail + scroll stay stable.
 */
export function uniqueAnchorsBySectionId(
  sections: PageSection[]
): Map<string, string> {
  const counts = new Map<string, number>()
  const out = new Map<string, string>()
  // Do not require Vue component registration — anchors are metadata-only.
  const ordered = [...(sections ?? [])]
    .filter((s) => typeof s.type === 'string' && s.type.length > 0)
    .filter((s) => isSectionVisible(s.props))
    .sort((a, b) => a.order - b.order)
  for (const section of ordered) {
    const base =
      resolveSectionAnchor(section.type, section.props)?.trim() ||
      section.id.replace(/[^a-zA-Z0-9_-]/g, '-') ||
      'section'
    const n = counts.get(base) ?? 0
    counts.set(base, n + 1)
    out.set(section.id, n === 0 ? base : `${base}-${n + 1}`)
  }
  return out
}
