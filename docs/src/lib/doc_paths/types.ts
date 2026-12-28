import type { DocPageInterface } from '../types/interfaces'

export type DocRouteParams = {
  lang: string
  category: string
  slug: string
}

export type ResolvedDocPage = {
  categoryName: string
  page: DocPageInterface & { title: string }
}
