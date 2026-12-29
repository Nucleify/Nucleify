import { isKnownCmsSection } from '../registry'
import type { PageSection } from '../validate_layout'

import { isSectionVisible } from '../use_section_props/is_section_visible'

export function orderedKnownSections(
  sections: PageSection[] | undefined | null
): PageSection[] {
  return [...(sections ?? [])]
    .filter((s) => isKnownCmsSection(s.type))
    .filter((s) => isSectionVisible(s.props))
    .sort((a, b) => a.order - b.order)
}
