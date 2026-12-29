import { getAllDocRoutes, findDocPage } from '../doc_paths'
import { loadDocContentServer } from '../utils/load_doc_content.server'

export async function getDocPageStaticPaths() {
  const routes = getAllDocRoutes()

  return Promise.all(
    routes.map(async ({ lang, category, slug }) => {
      const meta = findDocPage(category, slug, lang)
      const { html, headings } = await loadDocContentServer(category, slug, lang)

      return {
        params: { lang, category, slug },
        props: {
          title: meta?.page.title ?? slug,
          categoryName: meta?.categoryName ?? category,
          html,
          headings,
        },
      }
    }),
  )
}
