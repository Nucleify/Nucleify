import type { DocHeadingInterface } from '../../../lib/types/interfaces'
import type { FlatHeading } from '../types'

export function flattenHeadings(
  items: DocHeadingInterface[],
  depth = 0,
  out: FlatHeading[] = [],
): FlatHeading[] {
  for (const item of items) {
    out.push({ ...item, depth })
    if (item.children?.length) {
      flattenHeadings(item.children, depth + 1, out)
    }
  }
  return out
}
