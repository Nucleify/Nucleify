import { isPlainObject } from './is_plain_object'
import type { LayoutValidateResult } from './types'
import { validateLayout } from './validate_layout'

/** Normalize document `data` that stores sections at top-level or under `layout`. */
export function validateDocumentData(data: unknown): LayoutValidateResult {
  if (!isPlainObject(data)) {
    return { ok: false, error: 'data must be an object' }
  }
  if (Array.isArray(data.sections)) {
    return validateLayout({
      version: data.version ?? 1,
      title: data.title,
      slug: data.slug,
      locale: data.locale,
      sections: data.sections,
      seo: data.seo,
    })
  }
  if (isPlainObject(data.layout)) {
    return validateLayout(data.layout)
  }
  // Empty / non-layout documents are allowed (fields-only).
  return {
    ok: true,
    layout: { version: 1, sections: [] },
  }
}
