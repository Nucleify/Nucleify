export function resolveStatusAndPublishAt(
  status: string,
  publishedAtRaw: unknown
): { status: string; published_at: string | null; deleted_at: string | null } {
  const now = new Date().toISOString()
  if (status === 'trash') {
    return { status, published_at: null, deleted_at: now }
  }
  if (status === 'scheduled') {
    const at =
      typeof publishedAtRaw === 'string' && publishedAtRaw.trim()
        ? new Date(publishedAtRaw).toISOString()
        : now
    if (new Date(at).getTime() <= Date.now()) {
      return { status: 'published', published_at: at, deleted_at: null }
    }
    return { status: 'scheduled', published_at: at, deleted_at: null }
  }
  if (status === 'published') {
    const at =
      typeof publishedAtRaw === 'string' && publishedAtRaw.trim()
        ? new Date(publishedAtRaw).toISOString()
        : now
    return { status: 'published', published_at: at, deleted_at: null }
  }
  return { status: 'draft', published_at: null, deleted_at: null }
}
