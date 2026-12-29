import { PLACEHOLDER_RE } from './constants'

export function extractPlaceholders(html: string): string[] {
  const seen = new Set<string>()
  for (const match of html.matchAll(PLACEHOLDER_RE)) {
    const key = match[1]?.trim()
    if (key) seen.add(key)
  }
  return [...seen]
}
