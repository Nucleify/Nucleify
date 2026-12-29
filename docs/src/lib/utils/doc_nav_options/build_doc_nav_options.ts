import type { DocCategoryInterface } from '../../types/interfaces'
import { resolveLocalized } from '../resolve_localized'
import { toDocNavValue } from './to_doc_nav_value'
import type { DocNavOptionInterface } from './types'

export function buildDocNavOptions(
  categories: DocCategoryInterface[],
  lang = 'en',
): DocNavOptionInterface[] {
  return categories.flatMap((category) =>
    category.pages.map((page) => ({
      title: resolveLocalized(page.title, lang),
      value: toDocNavValue(category.slug, page.slug),
    })),
  )
}
