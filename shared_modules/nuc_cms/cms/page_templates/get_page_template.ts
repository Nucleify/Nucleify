import { DEFAULT_PAGE_TEMPLATE_ID } from './constants'
import { byId } from './state'
import type { PageTemplateDefinition } from './types'

export function getPageTemplate(
  id: string | null | undefined
): PageTemplateDefinition | undefined {
  const key = String(id || '').trim()
  if (!key) return byId.get(DEFAULT_PAGE_TEMPLATE_ID)
  return byId.get(key) ?? byId.get(DEFAULT_PAGE_TEMPLATE_ID)
}
