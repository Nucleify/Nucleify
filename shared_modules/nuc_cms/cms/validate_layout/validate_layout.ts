import { isPlainObject } from './is_plain_object'
import type {
  LayoutValidateResult,
  PageLayout,
  PageSection,
  PageSeo,
} from './types'
import { migrateSectionTitleProps } from '../merge_props'
import { registerDefaultWidgets } from '../register_default_widgets'
import { isRegisteredWidgetType } from '../registry'

export function validateLayout(raw: unknown): LayoutValidateResult {
  // API / Nitro may load this module without admin_config side effects —
  // ensure widget catalog is present before type checks.
  registerDefaultWidgets()

  if (!isPlainObject(raw)) {
    return { ok: false, error: 'layout must be an object' }
  }

  const version = Number(raw.version ?? 1)
  if (!Number.isFinite(version) || version < 1) {
    return { ok: false, error: 'layout.version must be a positive number' }
  }

  const sectionsRaw = raw.sections
  if (!Array.isArray(sectionsRaw)) {
    return { ok: false, error: 'layout.sections must be an array' }
  }

  const sections: PageSection[] = []
  const seenIds = new Set<string>()

  for (let i = 0; i < sectionsRaw.length; i++) {
    const item = sectionsRaw[i]
    if (!isPlainObject(item)) {
      return { ok: false, error: `sections[${i}] must be an object` }
    }
    const id = String(item.id ?? '').trim()
    const type = String(item.type ?? '').trim()
    const order = Number(item.order ?? i)
    if (!id) return { ok: false, error: `sections[${i}].id is required` }
    if (seenIds.has(id)) {
      return { ok: false, error: `duplicate section id: ${id}` }
    }
    seenIds.add(id)
    if (!type) return { ok: false, error: `sections[${i}].type is required` }
    if (!isRegisteredWidgetType(type)) {
      return { ok: false, error: `unknown widget type: ${type}` }
    }
    if (!Number.isFinite(order)) {
      return { ok: false, error: `sections[${i}].order must be a number` }
    }
    const props = migrateSectionTitleProps(
      isPlainObject(item.props) ? item.props : {}
    )
    sections.push({ id, type, order, props })
  }

  sections.sort((a, b) => a.order - b.order)

  const layout: PageLayout = {
    version,
    sections,
  }
  if (typeof raw.title === 'string') layout.title = raw.title
  if (typeof raw.slug === 'string') layout.slug = raw.slug
  if (typeof raw.locale === 'string') layout.locale = raw.locale
  if (isPlainObject(raw.seo)) {
    const seo: PageSeo = {}
    for (const key of [
      'title',
      'description',
      'shareTitle',
      'ogImage',
      'canonical',
      'robots',
    ] as const) {
      if (typeof raw.seo[key] === 'string') seo[key] = raw.seo[key]
    }
    layout.seo = seo
  }

  return { ok: true, layout }
}
