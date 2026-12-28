import type { SUPPORTED_LOCALES } from './constants'

export type LocaleDict = Record<string, string>
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]

export type NuxtFetch = <T>(
  url: string,
  options?: Record<string, unknown>
) => Promise<T>
