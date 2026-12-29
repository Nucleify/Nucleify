export function parseApiSlug(slug: string | string[] | undefined): string[] {
  const raw = Array.isArray(slug) ? slug.join('/') : String(slug ?? '')
  return raw
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean)
}
