import { DOC_CATEGORIES } from '../constants/docs'
import { DEFAULT_LANG } from '../constants/languages'
import { resolveLocalized } from '../utils/resolve_localized'
import type { ResolvedDocPage } from './types'

export function findDocPage(
  category: string,
  slug: string,
  lang: string = DEFAULT_LANG,
): ResolvedDocPage | null {
  const normCat = category.replace(/_/g, '-')
  const normSlug = slug.replace(/_/g, '-')
  const cat = DOC_CATEGORIES.find(
    (c) => c.slug === category || c.slug === normCat
  )
  const page = cat?.pages.find((p) => p.slug === slug || p.slug === normSlug)
  if (!cat || !page) return null
  return {
    categoryName: resolveLocalized(cat.name, lang),
    page: { ...page, title: resolveLocalized(page.title, lang) },
  }
}
