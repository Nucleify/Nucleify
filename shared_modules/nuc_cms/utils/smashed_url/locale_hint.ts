import { LOCALE_CODES } from './constants'
import { tokenizeSmash } from './tokenize_smash'

export function localeHint(parts: string[]): string | undefined {
  const first = parts[0]
  if (!first) return undefined
  if (LOCALE_CODES.has(first)) return first

  const tokens = tokenizeSmash(first)
  return tokens.find((token) => LOCALE_CODES.has(token))
}
