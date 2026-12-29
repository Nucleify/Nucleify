import { DEFAULT_PAGE_TEMPLATE_ID } from './constants'
import { getPageTemplate } from './get_page_template'
import type { PageTemplateDefinition } from './types'

export function resolvePageTemplate(
  id: string | null | undefined
): PageTemplateDefinition {
  return (
    getPageTemplate(id) ?? {
      id: DEFAULT_PAGE_TEMPLATE_ID,
      label: 'Rail',
      frameEffects: true,
    }
  )
}
