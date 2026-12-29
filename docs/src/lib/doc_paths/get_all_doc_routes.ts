import { DOC_CATEGORIES } from '../constants/docs'
import { DOC_LANGUAGES } from '../constants/languages'
import type { DocRouteParams } from './types'

export function getAllDocRoutes(): DocRouteParams[] {
  const routes: DocRouteParams[] = []
  for (const lang of DOC_LANGUAGES) {
    for (const category of DOC_CATEGORIES) {
      for (const page of category.pages) {
        routes.push({ lang: lang.code, category: category.slug, slug: page.slug })
      }
    }
  }
  return routes
}
