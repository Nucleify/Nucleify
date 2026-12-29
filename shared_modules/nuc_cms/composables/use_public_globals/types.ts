export type PublicGlobalPayload = {
  slug: string
  locale: string
  data: Record<string, unknown>
  source: 'cms' | 'missing'
}
