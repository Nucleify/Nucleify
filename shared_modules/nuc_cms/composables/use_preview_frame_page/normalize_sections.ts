import type { PageSection } from '../../cms/validate_layout'

export function normalizeSections(raw: unknown): PageSection[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === 'object' && !Array.isArray(item))
    )
    .map((item, index) => ({
      id: String(item.id ?? `section-${index}`),
      type: String(item.type ?? ''),
      order: Number(item.order ?? index),
      props:
        item.props &&
        typeof item.props === 'object' &&
        !Array.isArray(item.props)
          ? (item.props as Record<string, unknown>)
          : {},
    }))
    .filter((s) => Boolean(s.type))
}
