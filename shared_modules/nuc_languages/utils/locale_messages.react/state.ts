import {
  getActiveLocale,
  getDefaultLocale,
  type LocaleCode,
} from '../active_locale.react'
import { type LocaleDict, SUPPORTED_LOCALES } from '../fetch_locale_messages'

export const defaultLocale = getDefaultLocale()

export const locales = Object.fromEntries(
  SUPPORTED_LOCALES.map((code) => [code, {} as LocaleDict])
) as Record<LocaleCode, LocaleDict>

export const enLocale = new Proxy({} as LocaleDict, {
  get(_target, prop) {
    if (typeof prop !== 'string') return undefined

    const active = locales[getActiveLocale()]
    const fallback = locales[defaultLocale]

    return active[prop] ?? fallback[prop] ?? prop
  },
}) as LocaleDict

export const plLocale = locales.pl
export const vnLocale = locales.vn
