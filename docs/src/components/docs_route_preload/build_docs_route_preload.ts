import { getAllDocRoutes, docHref } from '../../lib/doc_paths'

export function buildDocsRoutePreload() {
  const hrefs = [
    '/',
    ...getAllDocRoutes().map((r) => docHref(r.lang, r.category, r.slug)),
  ]

  const speculation = JSON.stringify({
    prefetch: [
      {
        source: 'list',
        urls: hrefs,
        eagerness: 'eager',
      },
    ],
  })

  return { hrefs, speculation }
}
