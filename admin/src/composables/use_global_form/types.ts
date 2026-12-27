export type GlobalDocumentRow = {
  id: string | null
  global_slug: string
  locale: string
  status: string
  data: Record<string, unknown>
}
