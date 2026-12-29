export type PostRow = {
  id: string
  slug: string
  title: string
  excerpt?: string
}

export type PostPayload = {
  id: string
  title: string
  excerpt?: string
  body: Record<string, unknown>[]
  seo?: {
    title?: string
    description?: string
    robots?: string
    canonical?: string
  } | null
}
