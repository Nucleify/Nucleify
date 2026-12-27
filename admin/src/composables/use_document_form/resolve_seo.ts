import { defaultSeoForSlug } from '@shared_modules'

export function resolveSeo(slug: string, raw: unknown): Record<string, unknown> {
  const fromDoc =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {}
  const defaults = defaultSeoForSlug(slug)
  if (!defaults) {
    return { title: '', description: '', robots: 'index,follow', ...fromDoc }
  }
  const hasCustom = Boolean(
    String(fromDoc.title || '').trim() ||
      String(fromDoc.description || '').trim()
  )
  return hasCustom ? { ...defaults, ...fromDoc } : { ...defaults }
}
