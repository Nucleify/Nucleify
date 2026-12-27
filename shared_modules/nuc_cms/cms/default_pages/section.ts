import type { PageSection } from '../validate_layout'

export function section(
  id: string,
  type: string,
  order: number,
  defaults: Record<string, Record<string, unknown>>
): PageSection {
  const props = defaults[type]
  return {
    id,
    type,
    order,
    props: props ? (structuredClone(props) as Record<string, unknown>) : {},
  }
}
