import type { PageSection } from '../../cms/validate_layout'

export function orderKey(sections: PageSection[]): string {
  return sections.map((s) => s.id).join('|')
}
