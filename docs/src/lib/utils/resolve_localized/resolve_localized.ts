import type { LocalizedString } from './types'

export function resolveLocalized(
  value: LocalizedString,
  lang: string,
): string {
  if (typeof value === 'string') return value
  if (lang === 'pl') return value.pl
  return value.en
}
