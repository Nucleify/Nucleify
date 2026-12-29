import { LOCALE_CODES } from './constants'

export function homeForLocale(locale: string | undefined): string {
  if (locale && LOCALE_CODES.has(locale)) return `/${locale}/home`
  return '/en/home'
}
