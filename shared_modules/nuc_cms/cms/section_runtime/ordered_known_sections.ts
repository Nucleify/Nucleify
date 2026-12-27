import { isKnownCmsSection } from '../registry'
import { isSectionVisible } from '../use_section_props'
import type { PageSection } from '../validate_layout'

export function orderedKnownSections(
  sections: PageSection[] | undefined | null
): PageSection[] {
  return [...(sections ?? [])]
    .filter((s) => isKnownCmsSection(s.type))
    .filter((s) => isSectionVisible(s.props))
    .sort((a, b) => a.order - b.order)
}
