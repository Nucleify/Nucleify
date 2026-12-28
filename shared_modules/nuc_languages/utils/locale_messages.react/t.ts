import { interpolate } from './interpolate'
import { defaultLocale, locales } from './state'
import type { TranslationParams } from './types'
import { getActiveLocale } from '../active_locale.react'

export function t(key: string, params?: TranslationParams): string {
  const active = locales[getActiveLocale()]
  const fallback = locales[defaultLocale]
  const template = active[key] ?? fallback[key] ?? key
  return interpolate(template, params)
}
