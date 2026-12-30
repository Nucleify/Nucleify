import { resolveApiUrl } from '@shared_modules'

export function buildTranslationsUrl(locale: string): string {
  const path = `/translations/locale/${locale}`
  const base = resolveApiUrl(path)
  if (typeof window === 'undefined') return base

  const separator = base.includes('?') ? '&' : '?'
  return `${base}${separator}t=${Date.now()}`
}
