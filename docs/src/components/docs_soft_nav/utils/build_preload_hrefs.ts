import { getAllDocRoutes, docHref } from '../../../lib/doc_paths'

export function buildPreloadHrefs(): string[] {
  return [
    '/',
    ...getAllDocRoutes().map((r) => docHref(r.lang, r.category, r.slug)),
  ]
}
