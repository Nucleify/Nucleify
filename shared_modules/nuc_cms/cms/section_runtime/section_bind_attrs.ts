import { resolveSectionAnchor } from '../default_pages'
import type { PageSection } from '../validate_layout'

export function sectionBindAttrs(
  section: PageSection,
  options?: { anchor?: string; frameLast?: boolean }
): Record<string, unknown> {
  const anchor =
    options?.anchor ||
    resolveSectionAnchor(section.type, section.props) ||
    section.id
  return {
    ...(section.props ?? {}),
    // Prefer explicit anchorId — `id` alone can be awkward in attrs/SSR.
    anchorId: anchor,
    id: anchor,
    'data-section-id': section.id,
    frameLast: options?.frameLast === true,
  }
}
