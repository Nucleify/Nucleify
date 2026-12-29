import { orderedKnownSections } from './ordered_known_sections'
import type { CmsRailItem } from './types'
import { uniqueAnchorsBySectionId } from './unique_anchors_by_section_id'
import type { PageSection } from '../validate_layout'

export function railItemsFromSections(sections: PageSection[]): CmsRailItem[] {
  const anchors = uniqueAnchorsBySectionId(sections)
  return orderedKnownSections(sections).map((section) => {
    const fromProps =
      section.props && typeof section.props.railLabel === 'string'
        ? section.props.railLabel.trim()
        : ''
    const anchor = anchors.get(section.id) || section.id
    // Rail key = CMS section id (unique). Label stays human (Ship / Intro).
    return { id: section.id, label: fromProps || anchor }
  })
}
