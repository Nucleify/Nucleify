import { getAllDocRoutes } from '../doc_paths'

export function getLegacyDocStaticPaths() {
  return getAllDocRoutes()
    .filter((route) => route.lang === 'en')
    .map((route) => ({
      params: { path: `${route.category}/${route.slug}` },
    }))
}
