import { patchSectionProps } from './patch_section_props'

import type { PageSection } from '../../cms/validate_layout'

/** Keep object identity for unchanged id+type rows so Vue does not remount them. */
export function mergeLiveSections(
  prev: PageSection[],
  next: PageSection[]
): PageSection[] {
  const byId = new Map(prev.map((row) => [row.id, row]))
  const merged: PageSection[] = []
  for (const src of next) {
    const row = byId.get(src.id)
    if (row && row.type === src.type) {
      row.order = src.order
      if (!row.props || typeof row.props !== 'object') {
        row.props = { ...(src.props ?? {}) }
      } else {
        patchSectionProps(row.props, src.props ?? {})
      }
      merged.push(row)
    } else {
      merged.push({
        id: src.id,
        type: src.type,
        order: src.order,
        props: { ...(src.props ?? {}) },
      })
    }
  }
  return merged
}
