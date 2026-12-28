import type { TranslationParams } from './types'

export function interpolate(
  template: string,
  params?: TranslationParams
): string {
  if (!params) return template

  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name]
    return value != null ? String(value) : match
  })
}
